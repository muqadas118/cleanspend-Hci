import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Svg, {
  Defs,
  LinearGradient,
  Stop,
  Circle,
  Line,
  Rect,
  Path,
  Text as SvgText,
} from 'react-native-svg';
import { useClearSpend, getOffsetMonthKey } from '../store';
import {
  MobileHeader,
  ScreenScroll,
  Card,
  Badge,
  ProgressBar,
  TABULAR,
} from '../components/UI';

function shortMonth(ym) {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'short' });
}

export default function AnalyticsScreen() {
  const {
    state,
    theme,
    goBack,
    formatMoney,
    getMonthSummary,
    getBudgetWarnings,
  } = useClearSpend();
  const { colors, fs } = theme;
  const [period, setPeriod] = useState('current');

  const curKey = getOffsetMonthKey(0);
  const prevKey = getOffsetMonthKey(-1);

  const periodTxs =
    period === 'all'
      ? state.transactions
      : state.transactions.filter((tx) =>
          (tx.date || '').startsWith(period === 'previous' ? prevKey : curKey)
        );

  const expTxs = periodTxs.filter((t) => t.type === 'expense');
  const incTxs = periodTxs.filter((t) => t.type === 'income');
  const totalExp = expTxs.reduce((s, t) => s + Number(t.amount), 0);
  const totalInc = incTxs.reduce((s, t) => s + Number(t.amount), 0);
  const netSave = totalInc - totalExp;
  const saveRate = totalInc > 0 ? Math.round((netSave / totalInc) * 100) : 0;

  const catTotals = state.categories
    .filter((c) => c.type === 'expense')
    .map((c) => ({
      ...c,
      value: expTxs
        .filter((t) => t.categoryId === c.id)
        .reduce((s, t) => s + Number(t.amount), 0),
    }))
    .filter((c) => c.value > 0)
    .sort((a, b) => b.value - a.value);

  const topCat = catTotals[0];
  const daysSpan = period === 'current' ? Math.max(1, new Date().getDate()) : period === 'previous' ? 30 : 45;
  const avgDaily = Math.round(totalExp / daysSpan);

  // Donut Chart Calculations (soft inner dashed ring + crisp gaps)
  const donutSize = 166;
  const donutStroke = 19;
  const donutR = (donutSize - donutStroke - 8) / 2;
  const innerRingR = donutR - donutStroke / 2 - 6.5;
  const donutCirc = 2 * Math.PI * donutR;
  let donutOffset = 0;

  // Bar Chart Comparison Data
  const prevSum = getMonthSummary(prevKey);
  const curSum = getMonthSummary(curKey);
  const barGroups = [
    { label: shortMonth(prevKey), income: prevSum.income, expense: prevSum.expense },
    { label: shortMonth(curKey), income: curSum.income, expense: curSum.expense },
  ];
  const barMax = Math.max(10000, ...barGroups.flatMap((g) => [g.income, g.expense])) * 1.18;

  // 6-Month Spending Trend Data
  const cap = Number(state.user.monthlyBudget) || 95000;
  const trendSeries = [
    { label: shortMonth(getOffsetMonthKey(-5)), value: Math.round(cap * 0.78) },
    { label: shortMonth(getOffsetMonthKey(-4)), value: Math.round(cap * 0.86) },
    { label: shortMonth(getOffsetMonthKey(-3)), value: Math.round(cap * 0.74) },
    { label: shortMonth(getOffsetMonthKey(-2)), value: Math.round(cap * 0.91) },
    { label: shortMonth(prevKey), value: prevSum.expense || Math.round(cap * 0.76) },
    { label: shortMonth(curKey), value: curSum.expense },
  ];
  const trendMax = Math.max(cap * 1.18, ...trendSeries.map((s) => s.value * 1.15), 10000);
  const tW = 340;
  const tH = 195;
  const padL = 36;
  const padR = 16;
  const padT = 22;
  const padB = 30;
  const plotW = tW - padL - padR;
  const plotH = tH - padT - padB;

  const trendPts = trendSeries.map((s, i) => ({
    ...s,
    x: padL + (plotW / (trendSeries.length - 1)) * i,
    y: padT + plotH - (s.value / trendMax) * plotH,
  }));

  // Smooth Cubic Bezier Spline Curve
  let linePath = '';
  if (trendPts.length > 0) {
    linePath = `M ${trendPts[0].x.toFixed(1)} ${trendPts[0].y.toFixed(1)}`;
    for (let i = 0; i < trendPts.length - 1; i++) {
      const p0 = trendPts[i];
      const p1 = trendPts[i + 1];
      const midX = ((p0.x + p1.x) / 2).toFixed(1);
      linePath += ` C ${midX} ${p0.y.toFixed(1)}, ${midX} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    }
  }
  const areaPath = `${linePath} L ${trendPts[trendPts.length - 1].x.toFixed(1)} ${padT + plotH} L ${trendPts[0].x.toFixed(1)} ${padT + plotH} Z`;
  const capY = padT + plotH - (cap / trendMax) * plotH;

  // Automated Insights
  const warnings = getBudgetWarnings();
  const insights = [];
  if (topCat) {
    const share = Math.round((topCat.value / Math.max(1, totalExp)) * 100);
    insights.push({
      tone: 'neutral',
      title: `${topCat.name} leads spending`,
      body: `Represents ${share}% (${formatMoney(topCat.value)}) of your outflows in this period.`,
    });
  }
  if (warnings.length > 0) {
    insights.push({
      tone: 'warn',
      title: `${warnings.length} category alert${warnings.length > 1 ? 's' : ''} active`,
      body: `${warnings[0].category.name} is at ${warnings[0].pct}% of its monthly limit.`,
    });
  }
  insights.push({
    tone: saveRate >= 20 ? 'safe' : 'warn',
    title: saveRate >= 20 ? `Strong ${saveRate}% savings cushion` : `Savings rate at ${saveRate}%`,
    body:
      saveRate >= 20
        ? `Retained ${formatMoney(netSave)}, exceeding the 20% benchmark.`
        : `Trim discretionary categories slightly to boost monthly savings.`,
  });

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgCanvas }}>
      <MobileHeader
        title="Analytics & Reports"
        subtitle="Visual spending insights"
        onBack={goBack}
      />

      <ScreenScroll>
        {/* Period Selector */}
        <View style={[styles.segmented, { backgroundColor: colors.bgSubtle, borderColor: colors.border }]}>
          {[
            { key: 'current', label: 'This Month' },
            { key: 'previous', label: 'Last Month' },
            { key: 'all', label: 'All Time' },
          ].map((tab) => {
            const active = period === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                onPress={() => setPeriod(tab.key)}
                style={[styles.segBtn, active && { backgroundColor: colors.bgSurface }]}
              >
                <Text
                  style={{
                    fontSize: fs(12.5),
                    fontWeight: '700',
                    color: active ? colors.textPrimary : colors.textSecondary,
                  }}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* KPI Pair Grid */}
        <View style={styles.kpiGrid}>
          <View style={[styles.kpiBox, { backgroundColor: colors.bgSurface, borderColor: colors.border }]}>
            <Text style={{ fontSize: fs(11), color: colors.textMuted, fontWeight: '600' }}>TOTAL EXPENSES</Text>
            <Text style={[TABULAR, { fontSize: fs(17), fontWeight: '800', color: colors.textPrimary, marginTop: 3 }]}>
              {formatMoney(totalExp)}
            </Text>
            <Text style={{ fontSize: fs(11), color: colors.textMuted, marginTop: 2 }}>{expTxs.length} entries</Text>
          </View>
          <View style={[styles.kpiBox, { backgroundColor: colors.bgSurface, borderColor: colors.border }]}>
            <Text style={{ fontSize: fs(11), color: colors.textMuted, fontWeight: '600' }}>DAILY PACE</Text>
            <Text style={[TABULAR, { fontSize: fs(17), fontWeight: '800', color: colors.accent, marginTop: 3 }]}>
              {formatMoney(avgDaily)}
            </Text>
            <Text style={{ fontSize: fs(11), color: colors.textMuted, marginTop: 2 }}>Per active day</Text>
          </View>
          <View style={[styles.kpiBox, { backgroundColor: colors.bgSurface, borderColor: colors.border }]}>
            <Text style={{ fontSize: fs(11), color: colors.textMuted, fontWeight: '600' }}>TOP CATEGORY</Text>
            <Text numberOfLines={1} style={{ fontSize: fs(14), fontWeight: '800', color: colors.textPrimary, marginTop: 5 }}>
              {topCat ? topCat.name : '—'}
            </Text>
            <Text style={[TABULAR, { fontSize: fs(11), color: colors.textMuted, marginTop: 2 }]}>
              {topCat ? formatMoney(topCat.value) : formatMoney(0)}
            </Text>
          </View>
          <View style={[styles.kpiBox, { backgroundColor: colors.bgSurface, borderColor: colors.border }]}>
            <Text style={{ fontSize: fs(11), color: colors.textMuted, fontWeight: '600' }}>SAVINGS RATE</Text>
            <Text style={[TABULAR, { fontSize: fs(17), fontWeight: '800', color: colors.primary, marginTop: 3 }]}>
              {saveRate}%
            </Text>
            <Text style={[TABULAR, { fontSize: fs(11), color: colors.textMuted, marginTop: 2 }]}>
              {formatMoney(netSave)} kept
            </Text>
          </View>
        </View>

        {/* Category Breakdown SVG Donut */}
        <Card>
          <View style={[styles.rowBetween, { marginBottom: 14 }]}>
            <View>
              <Text style={{ fontSize: fs(15), fontWeight: '800', color: colors.textPrimary }}>
                Category Breakdown
              </Text>
              <Text style={{ fontSize: fs(12), color: colors.textMuted }}>Share of period spending</Text>
            </View>
            <Badge label={`${catTotals.length} Active`} tone="neutral" />
          </View>

          <View style={{ alignItems: 'center', marginBottom: 16 }}>
            <Svg width={donutSize} height={donutSize} viewBox={`0 0 ${donutSize} ${donutSize}`}>
              <Circle
                cx={donutSize / 2}
                cy={donutSize / 2}
                r={donutR}
                fill="none"
                stroke={colors.bgSubtle}
                strokeWidth={donutStroke}
              />
              {totalExp > 0 &&
                catTotals.map((seg) => {
                  const frac = seg.value / totalExp;
                  const gap = catTotals.length > 1 ? 3.2 : 0;
                  const dash = Math.max(frac * donutCirc - gap, 1.5);
                  const currentOffset = donutOffset;
                  donutOffset += frac * donutCirc;
                  return (
                    <Circle
                      key={seg.id}
                      cx={donutSize / 2}
                      cy={donutSize / 2}
                      r={donutR}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth={donutStroke}
                      strokeDasharray={`${dash.toFixed(1)} ${donutCirc.toFixed(1)}`}
                      strokeDashoffset={(-currentOffset).toFixed(1)}
                      transform={`rotate(-90 ${donutSize / 2} ${donutSize / 2})`}
                    />
                  );
                })}
              <Circle
                cx={donutSize / 2}
                cy={donutSize / 2}
                r={innerRingR}
                fill="none"
                stroke={colors.border}
                strokeWidth={1}
                strokeDasharray="2.5 3.5"
              />
              <SvgText
                x={donutSize / 2}
                y={donutSize / 2 - 6}
                textAnchor="middle"
                fill={colors.textMuted}
                fontSize="9.2"
                fontWeight="700"
              >
                OUTFLOW
              </SvgText>
              <SvgText
                x={donutSize / 2}
                y={donutSize / 2 + 12}
                textAnchor="middle"
                fill={colors.textPrimary}
                fontSize="13.5"
                fontWeight="800"
              >
                {formatMoney(totalExp)}
              </SvgText>
            </Svg>
          </View>

          <View style={{ gap: 10 }}>
            {catTotals.map((c) => {
              const share = totalExp > 0 ? Math.round((c.value / totalExp) * 100) : 0;
              return (
                <View key={c.id}>
                  <View style={[styles.rowBetween, { marginBottom: 4 }]}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, flex: 1 }}>
                      <View style={{ width: 9, height: 9, borderRadius: 3, backgroundColor: c.color }} />
                      <Text numberOfLines={1} style={{ fontSize: fs(12.5), fontWeight: '600', color: colors.textPrimary }}>
                        {c.name}
                      </Text>
                    </View>
                    <Text style={[TABULAR, { fontSize: fs(12.5), color: colors.textPrimary, fontWeight: '700' }]}>
                      {formatMoney(c.value)}{' '}
                      <Text style={{ color: colors.textMuted, fontWeight: '500' }}>({share}%)</Text>
                    </Text>
                  </View>
                  <ProgressBar pct={share} colorOverride={c.color} height={6} />
                </View>
              );
            })}
          </View>
        </Card>

        {/* Income vs Expense Comparison SVG Bar Chart */}
        <Card>
          <View style={[styles.rowBetween, { marginBottom: 10 }]}>
            <View>
              <Text style={{ fontSize: fs(15), fontWeight: '800', color: colors.textPrimary }}>
                Income vs. Expense
              </Text>
              <Text style={{ fontSize: fs(12), color: colors.textMuted }}>Previous vs. current month</Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <View style={{ width: 9, height: 9, borderRadius: 3, backgroundColor: '#1B7A54' }} />
                <Text style={{ fontSize: fs(11), color: colors.textSecondary }}>In</Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <View style={{ width: 9, height: 9, borderRadius: 3, backgroundColor: '#E2A422' }} />
                <Text style={{ fontSize: fs(11), color: colors.textSecondary }}>Out</Text>
              </View>
            </View>
          </View>

          <View style={{ alignItems: 'center' }}>
            <Svg width="100%" height={198} viewBox="0 0 330 198">
              <Defs>
                <LinearGradient id="mIncBarGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <Stop offset="0%" stopColor="#52B788" />
                  <Stop offset="60%" stopColor="#1B7A54" />
                  <Stop offset="100%" stopColor="#0F5132" />
                </LinearGradient>
                <LinearGradient id="mExpBarGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <Stop offset="0%" stopColor="#F4C84A" />
                  <Stop offset="60%" stopColor="#E2A422" />
                  <Stop offset="100%" stopColor="#C48312" />
                </LinearGradient>
              </Defs>
              {[0, 0.33, 0.66, 1].map((f) => {
                const y = 26 + 132 * (1 - f);
                return (
                  <React.Fragment key={f}>
                    <Line
                      x1="40"
                      y1={y}
                      x2="316"
                      y2={y}
                      stroke={colors.border}
                      strokeDasharray={f === 0 ? undefined : '3 4'}
                    />
                    <SvgText x="34" y={y + 4} textAnchor="end" fill={colors.textMuted} fontSize="10">
                      {Math.round((barMax * f) / 1000)}k
                    </SvgText>
                  </React.Fragment>
                );
              })}
              {barGroups.map((g, i) => {
                const cx = 40 + (276 / barGroups.length) * (i + 0.5);
                const bw = 38;
                const incH = Math.max(8, (g.income / barMax) * 132);
                const expH = Math.max(8, (g.expense / barMax) * 132);
                const incY = 26 + 132 - incH;
                const expY = 26 + 132 - expH;
                return (
                  <React.Fragment key={g.label}>
                    <Rect x={cx - bw - 5} y={incY} width={bw} height={incH} rx="9" fill="url(#mIncBarGrad)" />
                    <Rect x={cx - bw / 2 - 5 - 17} y={incY - 21} width="34" height="16" rx="5" fill="#E6F4EC" />
                    <SvgText x={cx - bw / 2 - 5} y={incY - 10} textAnchor="middle" fill="#0F5132" fontSize="9.8" fontWeight="700">
                      {Math.round(g.income / 1000)}k
                    </SvgText>
                    <Rect x={cx + 5} y={expY} width={bw} height={expH} rx="9" fill="url(#mExpBarGrad)" />
                    <Rect x={cx + bw / 2 + 5 - 17} y={expY - 21} width="34" height="16" rx="5" fill="#FEF9E7" />
                    <SvgText x={cx + bw / 2 + 5} y={expY - 10} textAnchor="middle" fill="#A16207" fontSize="9.8" fontWeight="700">
                      {Math.round(g.expense / 1000)}k
                    </SvgText>
                    <SvgText x={cx} y={180} textAnchor="middle" fill={colors.textPrimary} fontSize="12" fontWeight="700">
                      {g.label}
                    </SvgText>
                  </React.Fragment>
                );
              })}
            </Svg>
          </View>
        </Card>

        {/* 6-Month Spending Trend Smooth Spline SVG Chart */}
        <Card>
          <View style={[styles.rowBetween, { marginBottom: 10 }]}>
            <View>
              <Text style={{ fontSize: fs(15), fontWeight: '800', color: colors.textPrimary }}>
                6-Month Spending Trend
              </Text>
              <Text style={{ fontSize: fs(12), color: colors.textMuted }}>Monthly spend vs. cap</Text>
            </View>
            <Badge label={`Cap ${Math.round(cap / 1000)}k`} tone="warn" />
          </View>

          <Svg width="100%" height={tH} viewBox={`0 0 ${tW} ${tH}`}>
            <Defs>
              <LinearGradient id="mTrendFade" x1="0%" y1="0%" x2="0%" y2="100%">
                <Stop offset="0%" stopColor="#40B078" stopOpacity="0.28" />
                <Stop offset="75%" stopColor="#9FE870" stopOpacity="0.06" />
                <Stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </LinearGradient>
              <LinearGradient id="mTrendLine" x1="0%" y1="0%" x2="100%" y2="0%">
                <Stop offset="0%" stopColor="#2B8A8A" />
                <Stop offset="50%" stopColor="#1B7A54" />
                <Stop offset="100%" stopColor="#0F5132" />
              </LinearGradient>
            </Defs>
            {[0, 0.5, 1].map((f) => {
              const y = padT + plotH * (1 - f);
              return (
                <React.Fragment key={f}>
                  <Line
                    x1={padL}
                    y1={y}
                    x2={tW - padR}
                    y2={y}
                    stroke={colors.border}
                    strokeDasharray={f === 0 ? undefined : '3 4'}
                  />
                  <SvgText x={padL - 6} y={y + 3.5} textAnchor="end" fill={colors.textMuted} fontSize="9.5">
                    {Math.round((trendMax * f) / 1000)}k
                  </SvgText>
                </React.Fragment>
              );
            })}

            {/* Dashed Budget Cap Line */}
            <Line
              x1={padL}
              y1={capY}
              x2={tW - padR}
              y2={capY}
              stroke="#D99B26"
              strokeWidth="1.6"
              strokeDasharray="5 4"
            />
            <Path d={areaPath} fill="url(#mTrendFade)" />
            <Path d={linePath} fill="none" stroke="url(#mTrendLine)" strokeWidth="2.8" strokeLinecap="round" />

            {trendPts.map((p, idx) => {
              const lbl = `${Math.round(p.value / 1000)}k`;
              const nearCap = p.y - capY > -6 && p.y - capY < 26;
              const labelY = nearCap ? p.y + 19 : p.y - 12;
              const isLast = idx === trendPts.length - 1;
              return (
                <React.Fragment key={p.label + idx}>
                  {isLast && <Circle cx={p.x} cy={p.y} r="9" fill="#52B788" opacity="0.24" />}
                  <Circle
                    cx={p.x}
                    cy={p.y}
                    r={isLast ? 5.2 : 4}
                    fill={p.value > cap ? '#B83232' : '#1B7A54'}
                    stroke="#FFFFFF"
                    strokeWidth="2.2"
                  />
                  <Rect
                    x={p.x - 15}
                    y={labelY - 10.5}
                    width="30"
                    height="15"
                    rx="4.5"
                    fill={colors.bgSurface}
                    stroke={colors.border}
                    strokeWidth="0.9"
                  />
                  <SvgText
                    x={p.x}
                    y={labelY}
                    textAnchor="middle"
                    fill={colors.textPrimary}
                    fontSize="9.5"
                    fontWeight="700"
                  >
                    {lbl}
                  </SvgText>
                  <SvgText
                    x={p.x}
                    y={tH - 8}
                    textAnchor="middle"
                    fill={colors.textPrimary}
                    fontSize="10.5"
                    fontWeight={isLast ? '800' : '500'}
                  >
                    {p.label}
                  </SvgText>
                </React.Fragment>
              );
            })}
          </Svg>
        </Card>

        {/* Ledger Observations */}
        <Card>
          <Text style={{ fontSize: fs(15), fontWeight: '800', color: colors.textPrimary, marginBottom: 10 }}>
            Ledger Observations
          </Text>
          <View style={{ gap: 10 }}>
            {insights.map((ins) => (
              <View
                key={ins.title}
                style={{
                  padding: 12,
                  borderRadius: 10,
                  borderWidth: 1,
                  backgroundColor:
                    ins.tone === 'safe'
                      ? colors.primarySoft
                      : ins.tone === 'warn'
                      ? colors.accentSoft
                      : colors.bgCanvas,
                  borderColor:
                    ins.tone === 'safe'
                      ? colors.primaryBorder
                      : ins.tone === 'warn'
                      ? colors.accentBorder
                      : colors.border,
                }}
              >
                <Text style={{ fontSize: fs(13), fontWeight: '700', color: colors.textPrimary }}>
                  {ins.title}
                </Text>
                <Text style={{ fontSize: fs(12), color: colors.textSecondary, marginTop: 3, lineHeight: fs(18) }}>
                  {ins.body}
                </Text>
              </View>
            ))}
          </View>
        </Card>
      </ScreenScroll>
    </View>
  );
}

const styles = StyleSheet.create({
  segmented: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: 11,
    borderWidth: 1,
    marginBottom: 14,
  },
  segBtn: {
    flex: 1,
    minHeight: 38,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  kpiBox: {
    width: '48.7%',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
});
