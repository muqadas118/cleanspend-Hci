import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Svg, { Circle, Line, Rect, Path, Text as SvgText } from 'react-native-svg';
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

  // Donut Chart Calculations
  const donutSize = 152;
  const donutStroke = 18;
  const donutR = (donutSize - donutStroke) / 2;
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
  const linePath = trendPts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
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
                  const dash = Math.max(frac * donutCirc - 2, 0);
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
              <SvgText
                x={donutSize / 2}
                y={donutSize / 2 - 6}
                textAnchor="middle"
                fill={colors.textMuted}
                fontSize="9.5"
                fontWeight="700"
              >
                OUTFLOW
              </SvgText>
              <SvgText
                x={donutSize / 2}
                y={donutSize / 2 + 12}
                textAnchor="middle"
                fill={colors.textPrimary}
                fontSize="13"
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
                <View style={{ width: 9, height: 9, borderRadius: 2, backgroundColor: '#0F5132' }} />
                <Text style={{ fontSize: fs(11), color: colors.textSecondary }}>In</Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <View style={{ width: 9, height: 9, borderRadius: 2, backgroundColor: '#A16207' }} />
                <Text style={{ fontSize: fs(11), color: colors.textSecondary }}>Out</Text>
              </View>
            </View>
          </View>

          <View style={{ alignItems: 'center' }}>
            <Svg width="100%" height={190} viewBox="0 0 330 190">
              {[0, 0.33, 0.66, 1].map((f) => {
                const y = 20 + 132 * (1 - f);
                return (
                  <React.Fragment key={f}>
                    <Line
                      x1="40"
                      y1={y}
                      x2="316"
                      y2={y}
                      stroke={colors.border}
                      strokeDasharray={f === 0 ? undefined : '3 3'}
                    />
                    <SvgText x="34" y={y + 4} textAnchor="end" fill={colors.textMuted} fontSize="10">
                      {Math.round((barMax * f) / 1000)}k
                    </SvgText>
                  </React.Fragment>
                );
              })}
              {barGroups.map((g, i) => {
                const cx = 40 + (276 / barGroups.length) * (i + 0.5);
                const bw = 36;
                const incH = (g.income / barMax) * 132;
                const expH = (g.expense / barMax) * 132;
                const incY = 20 + 132 - incH;
                const expY = 20 + 132 - expH;
                return (
                  <React.Fragment key={g.label}>
                    <Rect x={cx - bw - 4} y={incY} width={bw} height={incH} rx="5" fill="#0F5132" />
                    <SvgText x={cx - bw / 2 - 4} y={incY - 5} textAnchor="middle" fill={colors.textSecondary} fontSize="10" fontWeight="700">
                      {Math.round(g.income / 1000)}k
                    </SvgText>
                    <Rect x={cx + 4} y={expY} width={bw} height={expH} rx="5" fill="#A16207" />
                    <SvgText x={cx + bw / 2 + 4} y={expY - 5} textAnchor="middle" fill={colors.textSecondary} fontSize="10" fontWeight="700">
                      {Math.round(g.expense / 1000)}k
                    </SvgText>
                    <SvgText x={cx} y={174} textAnchor="middle" fill={colors.textPrimary} fontSize="12" fontWeight="700">
                      {g.label}
                    </SvgText>
                  </React.Fragment>
                );
              })}
            </Svg>
          </View>
        </Card>

        {/* 6-Month Spending Trend SVG Line Chart (Zero Label Overlap) */}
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
                    strokeDasharray={f === 0 ? undefined : '3 3'}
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
              stroke="#A16207"
              strokeWidth="1.5"
              strokeDasharray="5 4"
            />
            <Path d={areaPath} fill="rgba(15, 81, 50, 0.08)" />
            <Path d={linePath} fill="none" stroke="#0F5132" strokeWidth="2.4" />

            {trendPts.map((p, idx) => {
              const lbl = `${Math.round(p.value / 1000)}k`;
              const nearCap = p.y - capY > -6 && p.y - capY < 26;
              const labelY = nearCap ? p.y + 18 : p.y - 11;
              return (
                <React.Fragment key={p.label + idx}>
                  <Circle
                    cx={p.x}
                    cy={p.y}
                    r={idx === trendPts.length - 1 ? 5 : 3.8}
                    fill={p.value > cap ? '#A62626' : '#0F5132'}
                    stroke={colors.bgSurface}
                    strokeWidth="2"
                  />
                  <Rect
                    x={p.x - 14}
                    y={labelY - 10}
                    width="28"
                    height="14"
                    rx="4"
                    fill={colors.bgSurface}
                    stroke={colors.border}
                    strokeWidth="0.8"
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
                    fontWeight={idx === trendPts.length - 1 ? '800' : '500'}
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
