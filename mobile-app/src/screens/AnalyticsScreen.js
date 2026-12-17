import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Svg, {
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

function computeNiceScale(rawMax, intervals) {
  const steps = [
    1000, 2000, 2500, 5000, 10000, 15000, 20000, 25000, 30000, 40000, 50000,
    75000, 100000, 200000, 250000, 500000,
  ];
  const target = Math.max(rawMax * 1.14, 4000) / intervals;
  const step = steps.find((s) => s >= target) || Math.ceil(target / 50000) * 50000;
  const ticks = [];
  for (let i = 0; i <= intervals; i += 1) ticks.push(i * step);
  return { max: step * intervals, step, ticks };
}

const CHART_FONT = 'DM Sans, Plus Jakarta Sans, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif';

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

  // Donut Chart Calculations (crisp flat architectural ring)
  const donutSize = 166;
  const donutStroke = 19;
  const donutR = (donutSize - donutStroke - 6) / 2;
  const donutCirc = 2 * Math.PI * donutR;
  let donutOffset = 0;

  // Bar Chart Comparison Data
  const prevSum = getMonthSummary(prevKey);
  const curSum = getMonthSummary(curKey);
  const barGroups = [
    { label: shortMonth(prevKey), income: prevSum.income, expense: prevSum.expense },
    { label: shortMonth(curKey), income: curSum.income, expense: curSum.expense },
  ];
  const barRawMax = Math.max(10000, ...barGroups.flatMap((g) => [g.income, g.expense]));
  const barScale = computeNiceScale(barRawMax, 4);
  const barMax = barScale.max;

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
  const trendRawMax = Math.max(cap, ...trendSeries.map((s) => s.value), 10000);
  const trendScale = computeNiceScale(trendRawMax, 4);
  const trendMax = trendScale.max;
  const tW = 340;
  const tH = 198;
  const padL = 38;
  const padR = 16;
  const padT = 22;
  const padB = 30;
  const plotW = tW - padL - padR;
  const plotH = tH - padT - padB;
  const trendBaseY = padT + plotH;

  const trendPts = trendSeries.map((s, i) => ({
    ...s,
    x: padL + 14 + ((plotW - 22) / (trendSeries.length - 1)) * i,
    y: trendBaseY - (s.value / trendMax) * plotH,
  }));

  // Clean straight point-to-point financial line graph
  const linePath = trendPts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath =
    trendPts.length > 0
      ? `${linePath} L ${trendPts[trendPts.length - 1].x.toFixed(1)} ${trendBaseY} L ${trendPts[0].x.toFixed(1)} ${trendBaseY} Z`
      : '';
  const capY = trendBaseY - (cap / trendMax) * plotH;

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
                  const gap = catTotals.length > 1 ? 2 : 0;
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
                      strokeLinecap="butt"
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
                fontSize="9.2"
                fontWeight="600"
                fontFamily={CHART_FONT}
              >
                OUTFLOW
              </SvgText>
              <SvgText
                x={donutSize / 2}
                y={donutSize / 2 + 12}
                textAnchor="middle"
                fill={colors.textPrimary}
                fontSize="13.5"
                fontWeight="700"
                fontFamily={CHART_FONT}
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
                      <View style={{ width: 8, height: 8, borderRadius: 0, backgroundColor: c.color }} />
                      <Text numberOfLines={1} style={{ fontSize: fs(12.5), fontWeight: '600', color: colors.textPrimary }}>
                        {c.name}
                      </Text>
                    </View>
                    <Text style={[TABULAR, { fontSize: fs(12.5), color: colors.textPrimary, fontWeight: '700' }]}>
                      {formatMoney(c.value)}{' '}
                      <Text style={{ color: colors.textMuted, fontWeight: '500' }}>({share}%)</Text>
                    </Text>
                  </View>
                  <ProgressBar pct={share} colorOverride={c.color} height={5} />
                </View>
              );
            })}
          </View>
        </Card>

        {/* Income vs Expense Comparison SVG Bar Chart */}
        <Card>
          <View style={[styles.rowBetween, { marginBottom: 12 }]}>
            <View>
              <Text style={{ fontSize: fs(15), fontWeight: '800', color: colors.textPrimary }}>
                Income vs. Expense
              </Text>
              <Text style={{ fontSize: fs(12), color: colors.textMuted }}>Previous vs. current month</Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                <View style={{ width: 8, height: 8, borderRadius: 0, backgroundColor: '#0F5132' }} />
                <Text style={{ fontSize: fs(11), fontWeight: '600', color: colors.textSecondary }}>Income</Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                <View style={{ width: 8, height: 8, borderRadius: 0, backgroundColor: '#C98A28' }} />
                <Text style={{ fontSize: fs(11), fontWeight: '600', color: colors.textSecondary }}>Expense</Text>
              </View>
            </View>
          </View>

          <View style={{ alignItems: 'center' }}>
            <Svg width="100%" height={200} viewBox="0 0 330 200">
              {barScale.ticks.map((tick, idx) => {
                const baseY = 160;
                const y = baseY - (tick / barMax) * 134;
                const label = tick === 0 ? '0' : `${Math.round(tick / 1000)}k`;
                return (
                  <React.Fragment key={tick}>
                    <Line
                      x1="40"
                      y1={y}
                      x2="316"
                      y2={y}
                      stroke={idx === 0 ? colors.borderStrong : colors.border}
                      strokeWidth={idx === 0 ? 1.25 : 1}
                    />
                    <SvgText
                      x="33"
                      y={y + 3.5}
                      textAnchor="end"
                      fill={colors.textMuted}
                      fontSize="10"
                      fontFamily={CHART_FONT}
                    >
                      {label}
                    </SvgText>
                  </React.Fragment>
                );
              })}
              {barGroups.map((g, i) => {
                const cx = 40 + (276 / barGroups.length) * (i + 0.5);
                const bw = 28;
                const gap = 7;
                const baseY = 160;
                const incH = Math.max(2, (g.income / barMax) * 134);
                const expH = Math.max(2, (g.expense / barMax) * 134);
                const incY = baseY - incH;
                const expY = baseY - expH;
                return (
                  <React.Fragment key={g.label}>
                    <Rect x={cx - bw - gap / 2} y={incY} width={bw} height={incH} rx="0" fill="#0F5132" />
                    <SvgText
                      x={cx - bw / 2 - gap / 2}
                      y={incY - 6}
                      textAnchor="middle"
                      fill={colors.textPrimary}
                      fontSize="10.5"
                      fontWeight="600"
                      fontFamily={CHART_FONT}
                    >
                      {Math.round(g.income / 1000)}k
                    </SvgText>
                    <Rect x={cx + gap / 2} y={expY} width={bw} height={expH} rx="0" fill="#C98A28" />
                    <SvgText
                      x={cx + bw / 2 + gap / 2}
                      y={expY - 6}
                      textAnchor="middle"
                      fill={colors.textPrimary}
                      fontSize="10.5"
                      fontWeight="600"
                      fontFamily={CHART_FONT}
                    >
                      {Math.round(g.expense / 1000)}k
                    </SvgText>
                    <Line x1={cx} y1={baseY} x2={cx} y2={baseY + 4} stroke={colors.borderStrong} strokeWidth="1.2" />
                    <SvgText
                      x={cx}
                      y={180}
                      textAnchor="middle"
                      fill={colors.textSecondary}
                      fontSize="11.5"
                      fontWeight="600"
                      fontFamily={CHART_FONT}
                    >
                      {g.label}
                    </SvgText>
                  </React.Fragment>
                );
              })}
            </Svg>
          </View>
        </Card>

        {/* 6-Month Spending Trend Line Chart */}
        <Card>
          <View style={[styles.rowBetween, { marginBottom: 10 }]}>
            <View>
              <Text style={{ fontSize: fs(15), fontWeight: '800', color: colors.textPrimary }}>
                6-Month Spending Trend
              </Text>
              <Text style={{ fontSize: fs(12), color: colors.textMuted }}>Monthly spend vs. cap</Text>
            </View>
            <Text style={[TABULAR, { fontSize: fs(11.5), fontWeight: '700', color: '#9A6612' }]}>
              Cap · {Math.round(cap / 1000)}k
            </Text>
          </View>

          <Svg width="100%" height={tH} viewBox={`0 0 ${tW} ${tH}`}>
            {trendScale.ticks.map((tick, idx) => {
              const y = trendBaseY - (tick / trendMax) * plotH;
              const label = tick === 0 ? '0' : `${Math.round(tick / 1000)}k`;
              return (
                <React.Fragment key={tick}>
                  <Line
                    x1={padL}
                    y1={y}
                    x2={tW - padR}
                    y2={y}
                    stroke={idx === 0 ? colors.borderStrong : colors.border}
                    strokeWidth={idx === 0 ? 1.25 : 1}
                  />
                  <SvgText
                    x={padL - 6}
                    y={y + 3.5}
                    textAnchor="end"
                    fill={colors.textMuted}
                    fontSize="9.5"
                    fontFamily={CHART_FONT}
                  >
                    {label}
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
              stroke="#B87D20"
              strokeWidth="1.25"
              strokeDasharray="4 3"
            />
            <Path d={areaPath} fill="#0F5132" fillOpacity="0.06" />
            <Path d={linePath} fill="none" stroke="#0F5132" strokeWidth="2" strokeLinejoin="miter" />

            {trendPts.map((p, idx) => {
              const lbl = `${Math.round(p.value / 1000)}k`;
              const nearCap = p.y - capY > -6 && p.y - capY < 24;
              const labelY = nearCap ? p.y + 17 : p.y - 9;
              const isLast = idx === trendPts.length - 1;
              const dotStroke = p.value > cap ? '#B91C1C' : '#0F5132';
              return (
                <React.Fragment key={p.label + idx}>
                  <Line
                    x1={p.x}
                    y1={trendBaseY}
                    x2={p.x}
                    y2={trendBaseY + 4}
                    stroke={colors.borderStrong}
                    strokeWidth="1.1"
                  />
                  <Circle
                    cx={p.x}
                    cy={p.y}
                    r={isLast ? 3.8 : 3.2}
                    fill={isLast ? dotStroke : colors.bgSurface}
                    stroke={dotStroke}
                    strokeWidth="1.9"
                  />
                  <SvgText
                    x={p.x}
                    y={labelY}
                    textAnchor="middle"
                    fill={colors.textPrimary}
                    fontSize="9.8"
                    fontWeight="600"
                    fontFamily={CHART_FONT}
                  >
                    {lbl}
                  </SvgText>
                  <SvgText
                    x={p.x}
                    y={tH - 8}
                    textAnchor="middle"
                    fill={isLast ? colors.textPrimary : colors.textSecondary}
                    fontSize="10.5"
                    fontWeight={isLast ? '700' : '500'}
                    fontFamily={CHART_FONT}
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
