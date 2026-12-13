import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useClearSpend, currentMonthKey, formatMonthLabel } from '../store';
import {
  MobileHeader,
  ScreenScroll,
  Card,
  Badge,
  ProgressBar,
  CategoryIcon,
  PrimaryButton,
  TABULAR,
} from '../components/UI';

export default function BudgetPlannerScreen() {
  const {
    state,
    setState,
    theme,
    navigate,
    formatMoney,
    getMonthSummary,
    getCategorySpending,
    showSnackbar,
  } = useClearSpend();
  const { colors, fs } = theme;
  const mk = currentMonthKey();
  const summary = getMonthSummary(mk);
  const threshold = Number(state.user.alertThreshold) || 80;
  const expCats = state.categories.filter((c) => c.type === 'expense');

  const [capInput, setCapInput] = useState(String(state.user.monthlyBudget));
  const [catDrafts, setCatDrafts] = useState(() => {
    const map = {};
    expCats.forEach((c) => {
      map[c.id] = String(c.budget || 0);
    });
    return map;
  });

  useEffect(() => {
    setCapInput(String(state.user.monthlyBudget));
    const map = {};
    state.categories
      .filter((c) => c.type === 'expense')
      .forEach((c) => {
        map[c.id] = String(c.budget || 0);
      });
    setCatDrafts(map);
  }, [state.user.monthlyBudget, state.categories]);

  const totalAllocated = expCats.reduce((s, c) => s + Number(c.budget || 0), 0);
  const capTone =
    summary.budgetPct >= 100
      ? 'danger'
      : summary.budgetPct >= threshold
      ? 'warn'
      : 'safe';

  let safeCount = 0;
  let warnCount = 0;
  let overCount = 0;
  expCats.forEach((c) => {
    const spent = getCategorySpending(c.id, mk);
    const pct = c.budget > 0 ? Math.round((spent / c.budget) * 100) : 0;
    if (c.budget > 0 && pct >= 100) overCount++;
    else if (c.budget > 0 && pct >= threshold) warnCount++;
    else safeCount++;
  });

  function saveAllBudgets(customCap) {
    const nextCap = Math.round(Number(customCap !== undefined ? customCap : capInput) || state.user.monthlyBudget);
    if (nextCap < 500) {
      showSnackbar('Monthly cap must be at least 500.');
      return;
    }

    setState((prev) => ({
      ...prev,
      user: { ...prev.user, monthlyBudget: nextCap },
      categories: prev.categories.map((c) => {
        if (c.type !== 'expense') return c;
        const val = Math.max(0, Math.round(Number(catDrafts[c.id]) || 0));
        return { ...c, budget: val };
      }),
    }));
    showSnackbar('Monthly budget plan saved across ClearSpend.');
  }

  function matchCategorySum() {
    const sum = expCats.reduce((s, c) => s + Math.max(0, Math.round(Number(catDrafts[c.id]) || 0)), 0);
    if (sum > 0) {
      setCapInput(String(sum));
      saveAllBudgets(sum);
    }
  }

  const inc = Number(state.user.monthlyIncome) || 155000;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgCanvas }}>
      <MobileHeader
        title="Monthly Budget"
        subtitle={formatMonthLabel(mk)}
        rightAction={
          <TouchableOpacity
            onPress={() => saveAllBudgets()}
            accessibilityRole="button"
            style={[styles.saveChip, { backgroundColor: colors.primary }]}
          >
            <Feather name="check" size={14} color={colors.textOnPrimary} />
            <Text style={{ fontSize: fs(12), fontWeight: '700', color: colors.textOnPrimary }}>Save</Text>
          </TouchableOpacity>
        }
      />

      <ScreenScroll>
        {/* Allocation Mismatch Warning */}
        {totalAllocated > summary.budget && (
          <View
            style={[
              styles.warnBanner,
              { backgroundColor: colors.accentSoft, borderColor: colors.accentBorder },
            ]}
          >
            <Feather name="alert-triangle" size={18} color={colors.accent} style={{ marginTop: 2 }} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: fs(13), fontWeight: '700', color: colors.textPrimary }}>
                Categories exceed cap by {formatMoney(totalAllocated - summary.budget)}
              </Text>
              <Text style={[TABULAR, { fontSize: fs(12), color: colors.textSecondary, marginTop: 2 }]}>
                Allocated {formatMoney(totalAllocated)} vs cap {formatMoney(summary.budget)}.
              </Text>
              <TouchableOpacity onPress={matchCategorySum} style={{ marginTop: 6, alignSelf: 'flex-start' }}>
                <Text style={{ fontSize: fs(12), fontWeight: '800', color: colors.accent }}>
                  Match Cap to Category Sum &rarr;
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Overall Cap Editor Card */}
        <Card>
          <View style={styles.rowBetween}>
            <Text style={{ fontSize: fs(11), fontWeight: '700', color: colors.textMuted, letterSpacing: 0.7 }}>
              OVERALL SPENDING CAP
            </Text>
            <Badge label={`${summary.budgetPct}% used`} tone={capTone} />
          </View>

          <View style={styles.capInputRow}>
            <View
              style={[
                styles.capBox,
                { backgroundColor: colors.bgCanvas, borderColor: colors.borderStrong },
              ]}
            >
              <Text style={{ fontSize: fs(12.5), fontWeight: '700', color: colors.textMuted, marginRight: 6 }}>
                {state.user.currency}
              </Text>
              <TextInput
                value={capInput}
                onChangeText={(t) => setCapInput(t.replace(/[^0-9]/g, ''))}
                keyboardType="numeric"
                style={[
                  TABULAR,
                  {
                    flex: 1,
                    minHeight: 44,
                    fontSize: fs(18),
                    fontWeight: '800',
                    color: colors.textPrimary,
                    outlineStyle: 'none',
                  },
                ]}
              />
            </View>
            <PrimaryButton label="Update" onPress={() => saveAllBudgets()} />
          </View>

          <ProgressBar pct={summary.budgetPct} tone={capTone} height={10} />
          <View style={[styles.rowBetween, { marginTop: 8 }]}>
            <Text style={[TABULAR, { fontSize: fs(12), color: colors.textSecondary }]}>
              Spent: <Text style={{ fontWeight: '700', color: colors.textPrimary }}>{formatMoney(summary.expense)}</Text>
            </Text>
            <Text
              style={[
                TABULAR,
                {
                  fontSize: fs(12),
                  fontWeight: '700',
                  color: summary.remaining < 0 ? colors.danger : colors.primary,
                },
              ]}
            >
              {summary.remaining >= 0
                ? `${formatMoney(summary.remaining)} left`
                : `${formatMoney(Math.abs(summary.remaining))} over`}
            </Text>
          </View>
        </Card>

        {/* Traffic-Light Health Summary */}
        <View style={styles.healthRow}>
          <View style={[styles.healthPill, { backgroundColor: colors.primarySoft, borderColor: colors.primaryBorder }]}>
            <Text style={[TABULAR, { fontSize: fs(17), fontWeight: '800', color: colors.primary }]}>{safeCount}</Text>
            <Text style={{ fontSize: fs(11), fontWeight: '700', color: colors.primary }}>Safe</Text>
          </View>
          <View style={[styles.healthPill, { backgroundColor: colors.accentSoft, borderColor: colors.accentBorder }]}>
            <Text style={[TABULAR, { fontSize: fs(17), fontWeight: '800', color: colors.accent }]}>{warnCount}</Text>
            <Text style={{ fontSize: fs(11), fontWeight: '700', color: colors.accent }}>Near Limit</Text>
          </View>
          <View style={[styles.healthPill, { backgroundColor: colors.dangerSoft, borderColor: colors.dangerBorder }]}>
            <Text style={[TABULAR, { fontSize: fs(17), fontWeight: '800', color: colors.danger }]}>{overCount}</Text>
            <Text style={{ fontSize: fs(11), fontWeight: '700', color: colors.danger }}>Exceeded</Text>
          </View>
        </View>

        {/* Per-Category Budget Editors */}
        <Card>
          <View style={[styles.rowBetween, { marginBottom: 12 }]}>
            <View>
              <Text style={{ fontSize: fs(15), fontWeight: '800', color: colors.textPrimary }}>
                Category Limits
              </Text>
              <Text style={{ fontSize: fs(12), color: colors.textMuted }}>
                Edit any limit and tap Save Plan
              </Text>
            </View>
            <Text style={[TABULAR, { fontSize: fs(11.5), fontWeight: '700', color: colors.textMuted }]}>
              {expCats.length} categories
            </Text>
          </View>

          <View style={{ gap: 12 }}>
            {expCats.map((cat) => {
              const spent = getCategorySpending(cat.id, mk);
              const draftLimit = Number(catDrafts[cat.id]) || 0;
              const pct = draftLimit > 0 ? Math.round((spent / draftLimit) * 100) : 0;
              const tone =
                draftLimit > 0 && pct >= 100
                  ? 'danger'
                  : draftLimit > 0 && pct >= threshold
                  ? 'warn'
                  : 'safe';

              return (
                <View
                  key={cat.id}
                  style={[
                    styles.catCard,
                    { backgroundColor: colors.bgCanvas, borderColor: colors.border },
                  ]}
                >
                  <View style={[styles.rowBetween, { marginBottom: 8 }]}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9, flex: 1 }}>
                      <CategoryIcon icon={cat.icon} color={cat.color} size={34} />
                      <View style={{ flex: 1 }}>
                        <Text
                          numberOfLines={1}
                          style={{ fontSize: fs(13.5), fontWeight: '700', color: colors.textPrimary }}
                        >
                          {cat.name}
                        </Text>
                        <Text style={[TABULAR, { fontSize: fs(11.5), color: colors.textMuted }]}>
                          Spent {formatMoney(spent)} · {pct}%
                        </Text>
                      </View>
                    </View>

                    <TextInput
                      value={catDrafts[cat.id] ?? String(cat.budget)}
                      onChangeText={(t) =>
                        setCatDrafts((prev) => ({ ...prev, [cat.id]: t.replace(/[^0-9]/g, '') }))
                      }
                      keyboardType="numeric"
                      accessibilityLabel={`${cat.name} monthly limit`}
                      style={[
                        TABULAR,
                        styles.catLimitInput,
                        {
                          backgroundColor: colors.bgSurface,
                          borderColor: colors.borderStrong,
                          color: colors.textPrimary,
                          fontSize: fs(13),
                        },
                      ]}
                    />
                  </View>
                  <ProgressBar pct={pct} tone={tone} height={7} />
                </View>
              );
            })}
          </View>

          <PrimaryButton
            label="Save Budget Plan"
            icon="check"
            onPress={() => saveAllBudgets()}
            style={{ marginTop: 14 }}
          />
        </Card>

        {/* 50/30/20 Planning Benchmark */}
        <Card>
          <Text style={{ fontSize: fs(11), fontWeight: '700', color: colors.textMuted, letterSpacing: 0.7 }}>
            50 / 30 / 20 REFERENCE GUIDE
          </Text>
          <Text style={[TABULAR, { fontSize: fs(13), color: colors.textSecondary, marginTop: 4, marginBottom: 12 }]}>
            Based on {formatMoney(inc)} monthly income
          </Text>
          {[
            { label: '50% Essentials (Housing, Groceries, Bills)', amt: inc * 0.5, color: colors.primary },
            { label: '30% Lifestyle (Shopping, Dining, Leisure)', amt: inc * 0.3, color: colors.accent },
            { label: '20% Savings & Goals', amt: inc * 0.2, color: '#2D6A6A' },
          ].map((row) => (
            <View
              key={row.label}
              style={[
                styles.ruleRow,
                { backgroundColor: colors.bgCanvas, borderColor: colors.border },
              ]}
            >
              <Text style={{ fontSize: fs(12), color: colors.textSecondary, flex: 1, marginRight: 8 }}>
                {row.label}
              </Text>
              <Text style={[TABULAR, { fontSize: fs(13), fontWeight: '800', color: row.color }]}>
                {formatMoney(row.amt)}
              </Text>
            </View>
          ))}
          <PrimaryButton
            label="View Spending Analytics"
            variant="secondary"
            icon="bar-chart-2"
            onPress={() => navigate('Analytics')}
            style={{ marginTop: 8 }}
          />
        </Card>
      </ScreenScroll>
    </View>
  );
}

const styles = StyleSheet.create({
  saveChip: {
    minHeight: 38,
    paddingHorizontal: 13,
    borderRadius: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  warnBanner: {
    flexDirection: 'row',
    gap: 10,
    padding: 13,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 14,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  capInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 10,
    marginBottom: 14,
  },
  capBox: {
    flex: 1,
    minHeight: 46,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  healthRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  healthPill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
  },
  catCard: {
    padding: 12,
    borderRadius: 11,
    borderWidth: 1,
  },
  catLimitInput: {
    width: 96,
    minHeight: 40,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 9,
    fontWeight: '700',
    textAlign: 'right',
    outlineStyle: 'none',
  },
  ruleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 11,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 8,
  },
});
