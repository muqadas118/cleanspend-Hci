import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useClearSpend, currentMonthKey, formatMonthLabel, formatDateShort } from '../store';
import {
  ScreenScroll,
  Card,
  Badge,
  ProgressBar,
  CategoryIcon,
  TABULAR,
} from '../components/UI';

export default function DashboardScreen() {
  const {
    state,
    theme,
    navigate,
    formatMoney,
    getTotalBalance,
    getMonthSummary,
    getBudgetWarnings,
    getCategory,
    getWallet,
    getCategorySpending,
  } = useClearSpend();
  const { colors, fs } = theme;
  const [recentFilter, setRecentFilter] = useState('all');
  const mk = currentMonthKey();
  const summary = getMonthSummary(mk);
  const totalBalance = getTotalBalance();
  const warnings = getBudgetWarnings(mk);

  const now = new Date();
  const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const daysLeft = Math.max(1, lastDayOfMonth - now.getDate() + 1);
  const dailySafe = Math.max(0, Math.floor(summary.remaining / daysLeft));

  const firstName = (state.user.name || 'User').split(' ')[0];
  const initials = (state.user.name || 'AK')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const budgetTone =
    summary.budgetPct >= 100
      ? 'danger'
      : summary.budgetPct >= state.user.alertThreshold
      ? 'warn'
      : 'safe';

  const topCategories = state.categories
    .filter((c) => c.type === 'expense' && c.budget > 0)
    .map((c) => {
      const spent = getCategorySpending(c.id, mk);
      const pct = Math.round((spent / c.budget) * 100);
      return { ...c, spent, pct };
    })
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 4);

  const recentTxs = [...state.transactions]
    .filter((tx) => recentFilter === 'all' || tx.type === recentFilter)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  const quickNav = [
    { label: 'Log Entry', icon: 'plus-circle', route: 'AddTransaction', color: colors.primary },
    { label: 'Budget', icon: 'sliders', route: 'Budget', color: '#7C4A2D' },
    { label: 'Analytics', icon: 'bar-chart-2', route: 'Analytics', color: '#2D6A6A' },
    { label: 'Bills', icon: 'calendar', route: 'Bills', color: colors.accent },
  ];

  return (
    <ScreenScroll contentContainerStyle={{ paddingTop: 14 }}>
      {/* Editorial Greeting Bar */}
      <View style={styles.topRow}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: fs(11), fontWeight: '700', color: colors.textMuted, letterSpacing: 0.7 }}>
            {formatMonthLabel(mk).toUpperCase()}
          </Text>
          <Text style={{ fontSize: fs(22), fontWeight: '800', color: colors.textPrimary, letterSpacing: -0.4 }}>
            Hello, {firstName}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <TouchableOpacity
            onPress={() => navigate('Transactions', { autoFocusSearch: true })}
            accessibilityRole="button"
            accessibilityLabel="Search transactions"
            style={[styles.headerIconBtn, { backgroundColor: colors.bgSurface, borderColor: colors.border }]}
          >
            <Feather name="search" size={18} color={colors.textPrimary} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => navigate('Settings')}
            accessibilityRole="button"
            accessibilityLabel="Open profile and settings"
            style={[styles.avatarBtn, { backgroundColor: colors.primary }]}
          >
            <Text style={{ color: colors.textOnPrimary, fontSize: fs(13), fontWeight: '800' }}>
              {initials}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Proactive Budget Alert Card */}
      {warnings.length > 0 && (
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => navigate('Budget')}
          style={[
            styles.alertCard,
            {
              backgroundColor: warnings[0].exceeded ? colors.dangerSoft : colors.accentSoft,
              borderColor: warnings[0].exceeded ? colors.dangerBorder : colors.accentBorder,
            },
          ]}
        >
          <Feather
            name="alert-triangle"
            size={18}
            color={warnings[0].exceeded ? colors.danger : colors.accent}
            style={{ marginTop: 2 }}
          />
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: fs(13), fontWeight: '700', color: colors.textPrimary }}>
              {warnings[0].exceeded ? 'Limit Exceeded' : 'Near Limit'}: {warnings[0].category.name} ({warnings[0].pct}%)
            </Text>
            <Text style={[TABULAR, { fontSize: fs(12), color: colors.textSecondary, marginTop: 2 }]}>
              {formatMoney(warnings[0].spent)} of {formatMoney(warnings[0].budget)} used
              {warnings.length > 1 ? ` · +${warnings.length - 1} more alert` : ''}
            </Text>
          </View>
          <Feather name="chevron-right" size={18} color={colors.textSecondary} />
        </TouchableOpacity>
      )}

      {/* Main Balance & Monthly Pace Hero Card */}
      <Card style={{ padding: 18 }}>
        <View style={styles.rowBetween}>
          <Text style={{ fontSize: fs(11.5), fontWeight: '700', color: colors.textMuted, letterSpacing: 0.6 }}>
            TOTAL NET BALANCE
          </Text>
          <TouchableOpacity onPress={() => navigate('Wallets')}>
            <Text style={{ fontSize: fs(12), fontWeight: '700', color: colors.primary }}>
              {state.wallets.length} Wallets &rarr;
            </Text>
          </TouchableOpacity>
        </View>

        <Text
          style={[
            TABULAR,
            {
              fontSize: fs(28),
              fontWeight: '800',
              color: colors.textPrimary,
              letterSpacing: -0.6,
              marginTop: 4,
              marginBottom: 14,
            },
          ]}
        >
          {formatMoney(totalBalance)}
        </Text>

        {/* Spent vs Budget Bar */}
        <View
          style={[
            styles.paceBox,
            { backgroundColor: colors.bgCanvas, borderColor: colors.border },
          ]}
        >
          <View style={[styles.rowBetween, { marginBottom: 8 }]}>
            <Text style={{ fontSize: fs(12), fontWeight: '700', color: colors.textSecondary }}>
              Monthly Spending Pace
            </Text>
            <Badge label={`${summary.budgetPct}% of cap`} tone={budgetTone} />
          </View>
          <ProgressBar pct={summary.budgetPct} tone={budgetTone} height={9} />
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
          <View
            style={[
              styles.rowBetween,
              { marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.border },
            ]}
          >
            <Text style={{ fontSize: fs(11.5), color: colors.textMuted, fontWeight: '600' }}>
              Daily safe allowance ({daysLeft}d left)
            </Text>
            <Badge
              label={summary.remaining >= 0 ? `${formatMoney(dailySafe)} / day` : 'Cap Reached'}
              tone={summary.remaining >= 0 ? 'safe' : 'danger'}
            />
          </View>
        </View>

        {/* Income & Savings Mini KPI Pair */}
        <View style={styles.kpiPair}>
          <View style={[styles.miniKpi, { borderColor: colors.border, backgroundColor: colors.bgCanvas }]}>
            <Text style={{ fontSize: fs(11), color: colors.textMuted, fontWeight: '600' }}>
              Monthly Income
            </Text>
            <Text style={[TABULAR, { fontSize: fs(15), fontWeight: '800', color: colors.primary, marginTop: 2 }]}>
              {formatMoney(summary.income)}
            </Text>
          </View>
          <View style={[styles.miniKpi, { borderColor: colors.border, backgroundColor: colors.bgCanvas }]}>
            <Text style={{ fontSize: fs(11), color: colors.textMuted, fontWeight: '600' }}>
              Savings Rate
            </Text>
            <Text style={[TABULAR, { fontSize: fs(15), fontWeight: '800', color: colors.textPrimary, marginTop: 2 }]}>
              {summary.savingsRate}% retained
            </Text>
          </View>
        </View>
      </Card>

      {/* Thumb-Friendly Quick Actions */}
      <View style={styles.quickGrid}>
        {quickNav.map((item) => (
          <TouchableOpacity
            key={item.label}
            onPress={() => navigate(item.route)}
            activeOpacity={0.8}
            accessibilityRole="button"
            style={[
              styles.quickTile,
              { backgroundColor: colors.bgSurface, borderColor: colors.border },
            ]}
          >
            <View style={[styles.quickIcon, { backgroundColor: colors.bgCanvas }]}>
              <Feather name={item.icon} size={18} color={item.color} />
            </View>
            <Text style={{ fontSize: fs(11.5), fontWeight: '700', color: colors.textPrimary, marginTop: 6 }}>
              {item.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Top Category Budgets */}
      <Card>
        <View style={[styles.rowBetween, { marginBottom: 14 }]}>
          <View>
            <Text style={{ fontSize: fs(15), fontWeight: '800', color: colors.textPrimary }}>
              Category Limits
            </Text>
            <Text style={{ fontSize: fs(12), color: colors.textMuted }}>
              Highest-activity categories this month
            </Text>
          </View>
          <TouchableOpacity onPress={() => navigate('Budget')} style={{ minHeight: 34, justifyContent: 'center' }}>
            <Text style={{ fontSize: fs(12.5), fontWeight: '700', color: colors.primary }}>
              Adjust &rarr;
            </Text>
          </TouchableOpacity>
        </View>

        <View style={{ gap: 13 }}>
          {topCategories.map((c) => {
            const cTone =
              c.pct >= 100
                ? 'danger'
                : c.pct >= state.user.alertThreshold
                ? 'warn'
                : 'safe';
            return (
              <View key={c.id}>
                <View style={[styles.rowBetween, { marginBottom: 5 }]}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, flex: 1 }}>
                    <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: c.color }} />
                    <Text
                      numberOfLines={1}
                      style={{ fontSize: fs(13), fontWeight: '600', color: colors.textPrimary, flexShrink: 1 }}
                    >
                      {c.name}
                    </Text>
                    <Badge label={`${c.pct}%`} tone={cTone === 'safe' ? 'neutral' : cTone} />
                  </View>
                  <Text style={[TABULAR, { fontSize: fs(12), color: colors.textSecondary }]}>
                    <Text style={{ fontWeight: '700', color: colors.textPrimary }}>{formatMoney(c.spent)}</Text> /{' '}
                    {formatMoney(c.budget)}
                  </Text>
                </View>
                <ProgressBar pct={c.pct} tone={cTone} height={7} />
              </View>
            );
          })}
        </View>
      </Card>

      {/* Recent Transactions */}
      <Card>
        <View style={[styles.rowBetween, { marginBottom: 10 }]}>
          <View>
            <Text style={{ fontSize: fs(15), fontWeight: '800', color: colors.textPrimary }}>
              Recent Activity
            </Text>
            <Text style={{ fontSize: fs(12), color: colors.textMuted }}>
              Tap any entry to inspect in ledger
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => navigate('Transactions')}
            style={{ minHeight: 34, justifyContent: 'center' }}
          >
            <Text style={{ fontSize: fs(12.5), fontWeight: '700', color: colors.primary }}>
              View All &rarr;
            </Text>
          </TouchableOpacity>
        </View>

        <View
          style={{
            flexDirection: 'row',
            padding: 3,
            borderRadius: 10,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.bgSubtle,
            marginBottom: 8,
          }}
        >
          {[
            { key: 'all', label: 'All' },
            { key: 'expense', label: 'Expenses' },
            { key: 'income', label: 'Income' },
          ].map((tab) => {
            const active = recentFilter === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                onPress={() => setRecentFilter(tab.key)}
                style={{
                  flex: 1,
                  minHeight: 34,
                  borderRadius: 7,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: active ? colors.bgSurface : 'transparent',
                }}
              >
                <Text
                  style={{
                    fontSize: fs(12),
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

        {recentTxs.map((tx, idx) => {
          const cat = getCategory(tx.categoryId);
          const wal = getWallet(tx.walletId);
          const isInc = tx.type === 'income';
          return (
            <TouchableOpacity
              key={tx.id}
              onPress={() => navigate('TransactionDetail', { txId: tx.id })}
              activeOpacity={0.75}
              style={[
                styles.txRow,
                idx < recentTxs.length - 1 && {
                  borderBottomWidth: 1,
                  borderBottomColor: colors.border,
                },
              ]}
            >
              <CategoryIcon icon={cat.icon} color={cat.color} size={38} />
              <View style={{ flex: 1, marginHorizontal: 10 }}>
                <Text
                  numberOfLines={1}
                  style={{ fontSize: fs(13.5), fontWeight: '600', color: colors.textPrimary }}
                >
                  {tx.title}
                </Text>
                <Text numberOfLines={1} style={{ fontSize: fs(11.5), color: colors.textMuted, marginTop: 2 }}>
                  {cat.name} · {wal.name} · {formatDateShort(tx.date)}
                </Text>
              </View>
              <Text
                style={[
                  TABULAR,
                  {
                    fontSize: fs(13.5),
                    fontWeight: '700',
                    color: isInc ? colors.primary : colors.textPrimary,
                  },
                ]}
              >
                {isInc ? '+' : '-'}
                {formatMoney(tx.amount)}
              </Text>
            </TouchableOpacity>
          );
        })}
      </Card>
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  avatarBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIconBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertCard: {
    flexDirection: 'row',
    alignItems: 'center',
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
  paceBox: {
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 12,
  },
  kpiPair: {
    flexDirection: 'row',
    gap: 10,
  },
  miniKpi: {
    flex: 1,
    padding: 11,
    borderRadius: 10,
    borderWidth: 1,
  },
  quickGrid: {
    flexDirection: 'row',
    gap: 9,
    marginBottom: 14,
  },
  quickTile: {
    flex: 1,
    minHeight: 74,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  quickIcon: {
    width: 34,
    height: 34,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    minHeight: 56,
  },
});
