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
    { label: 'Add Entry', icon: 'plus-circle', route: 'AddTransaction', color: '#0F5132', bg: '#E6F4EC' },
    { label: 'Budget', icon: 'sliders', route: 'Budget', color: '#A16207', bg: '#FEF9E7' },
    { label: 'Reports', icon: 'bar-chart-2', route: 'Analytics', color: '#115E59', bg: '#E6F3F2' },
    { label: 'Bills', icon: 'calendar', route: 'Bills', color: '#334155', bg: '#EEF2F5' },
  ];

  const isDark = state.user.theme === 'dark';
  const heroBg = isDark ? '#153423' : '#0F5132';

  return (
    <ScreenScroll contentContainerStyle={{ paddingTop: 14 }}>
      {/* Clean Top Bar */}
      <View style={styles.topRow}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: fs(11), fontWeight: '700', color: colors.textMuted, letterSpacing: 0.7 }}>
            {formatMonthLabel(mk).toUpperCase()}
          </Text>
          <Text style={{ fontSize: fs(22), fontWeight: '800', color: colors.textPrimary, letterSpacing: -0.5 }}>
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

      {/* Signature Deep Pine Hero Balance Card */}
      <View style={[styles.heroCard, { backgroundColor: heroBg }]}>
        {/* Subtle decorative botanical corner highlight */}
        <View style={styles.heroGlowCircle} />

        <View style={styles.rowBetween}>
          <Text style={{ fontSize: fs(11), fontWeight: '700', color: 'rgba(255,255,255,0.72)', letterSpacing: 0.8 }}>
            TOTAL NET BALANCE
          </Text>
          <TouchableOpacity
            onPress={() => navigate('Wallets')}
            accessibilityRole="button"
            accessibilityLabel="View all 4 wallets"
            style={styles.heroWalletPill}
          >
            <Text style={{ fontSize: fs(11.5), fontWeight: '700', color: '#DDF9A8' }}>
              {state.wallets.length} Wallets &rarr;
            </Text>
          </TouchableOpacity>
        </View>

        <Text
          style={[
            TABULAR,
            {
              fontSize: fs(30),
              fontWeight: '800',
              color: '#FFFFFF',
              letterSpacing: -0.8,
              marginTop: 6,
              marginBottom: 14,
            },
          ]}
        >
          {formatMoney(totalBalance)}
        </Text>

        {/* Embedded Monthly Spending Pace */}
        <View style={styles.heroPaceBox}>
          <View style={[styles.rowBetween, { marginBottom: 8 }]}>
            <Text style={{ fontSize: fs(12), fontWeight: '700', color: 'rgba(255,255,255,0.88)' }}>
              Monthly Spending Pace
            </Text>
            <View
              style={[
                styles.heroPctChip,
                {
                  backgroundColor:
                    summary.budgetPct >= 100
                      ? '#E06666'
                      : summary.budgetPct >= state.user.alertThreshold
                      ? '#EAB308'
                      : '#9FE870',
                },
              ]}
            >
              <Text style={[TABULAR, { fontSize: fs(11), fontWeight: '800', color: '#0B2416' }]}>
                {summary.budgetPct}% of cap
              </Text>
            </View>
          </View>

          <View style={styles.heroProgressTrack}>
            <View
              style={[
                styles.heroProgressFill,
                {
                  width: `${Math.min(100, Math.max(0, summary.budgetPct))}%`,
                  backgroundColor:
                    summary.budgetPct >= 100
                      ? '#FCA5A5'
                      : summary.budgetPct >= state.user.alertThreshold
                      ? '#FDE047'
                      : '#9FE870',
                },
              ]}
            />
          </View>

          <View style={[styles.rowBetween, { marginTop: 9 }]}>
            <Text style={[TABULAR, { fontSize: fs(12), color: 'rgba(255,255,255,0.8)' }]}>
              Spent: <Text style={{ fontWeight: '800', color: '#FFFFFF' }}>{formatMoney(summary.expense)}</Text>
            </Text>
            <Text style={[TABULAR, { fontSize: fs(12), fontWeight: '800', color: '#9FE870' }]}>
              {summary.remaining >= 0
                ? `${formatMoney(summary.remaining)} left`
                : `${formatMoney(Math.abs(summary.remaining))} over`}
            </Text>
          </View>

          <View style={styles.heroDailyRow}>
            <Text style={{ fontSize: fs(11.5), color: 'rgba(255,255,255,0.75)', fontWeight: '600' }}>
              Daily safe allowance ({daysLeft}d left)
            </Text>
            <View style={styles.heroDailyPill}>
              <Text style={[TABULAR, { fontSize: fs(11.5), fontWeight: '800', color: '#0B2416' }]}>
                {summary.remaining >= 0 ? `${formatMoney(dailySafe)} / day` : 'Cap Reached'}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Clean Income & Savings Pair */}
      <View style={styles.kpiPair}>
        <View style={[styles.miniKpi, { borderColor: colors.border, backgroundColor: colors.bgSurface }]}>
          <View style={styles.rowBetween}>
            <Text style={{ fontSize: fs(11), color: colors.textMuted, fontWeight: '700' }}>INCOME</Text>
            <Feather name="arrow-down-left" size={14} color={colors.primary} />
          </View>
          <Text style={[TABULAR, { fontSize: fs(17), fontWeight: '800', color: colors.primary, marginTop: 4 }]}>
            {formatMoney(summary.income)}
          </Text>
        </View>
        <View style={[styles.miniKpi, { borderColor: colors.border, backgroundColor: colors.bgSurface }]}>
          <View style={styles.rowBetween}>
            <Text style={{ fontSize: fs(11), color: colors.textMuted, fontWeight: '700' }}>SAVED</Text>
            <Feather name="trending-up" size={14} color="#115E59" />
          </View>
          <Text style={[TABULAR, { fontSize: fs(17), fontWeight: '800', color: colors.textPrimary, marginTop: 4 }]}>
            {summary.savingsRate}% retained
          </Text>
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
            style={{ marginTop: 1 }}
          />
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: fs(13), fontWeight: '700', color: colors.textPrimary }}>
              {warnings[0].exceeded ? 'Limit Exceeded' : 'Near Limit'}: {warnings[0].category.name} ({warnings[0].pct}%)
            </Text>
            <Text style={[TABULAR, { fontSize: fs(11.5), color: colors.textSecondary, marginTop: 2 }]}>
              {formatMoney(warnings[0].spent)} of {formatMoney(warnings[0].budget)} used
              {warnings.length > 1 ? ` · +${warnings.length - 1} more` : ''}
            </Text>
          </View>
          <Feather name="chevron-right" size={18} color={colors.textSecondary} />
        </TouchableOpacity>
      )}

      {/* Fresh Botanical Quick Action Tiles */}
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
            <View
              style={[
                styles.quickIcon,
                { backgroundColor: isDark ? colors.bgSubtle : item.bg },
              ]}
            >
              <Feather name={item.icon} size={18} color={isDark ? colors.primary : item.color} />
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
          <TouchableOpacity
            onPress={() => navigate('Budget')}
            accessibilityRole="button"
            accessibilityLabel="Adjust category limits"
            style={{ minHeight: 44, paddingHorizontal: 6, justifyContent: 'center' }}
          >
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
              Tap any entry to view or edit
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => navigate('Transactions')}
            accessibilityRole="button"
            accessibilityLabel="View all transactions"
            style={{ minHeight: 44, paddingHorizontal: 6, justifyContent: 'center' }}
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
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                style={{
                  flex: 1,
                  minHeight: 44,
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
              accessibilityRole="button"
              accessibilityLabel={`${tx.title}, ${isInc ? 'income' : 'expense'} ${formatMoney(tx.amount)}`}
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
  heroCard: {
    borderRadius: 20,
    padding: 18,
    marginBottom: 12,
    overflow: 'hidden',
    position: 'relative',
    shadowColor: '#0F5132',
    shadowOpacity: 0.2,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  heroGlowCircle: {
    position: 'absolute',
    top: -42,
    right: -36,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(159, 232, 112, 0.14)',
  },
  heroWalletPill: {
    minHeight: 40,
    paddingHorizontal: 12,
    justifyContent: 'center',
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  heroPaceBox: {
    padding: 13,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.09)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  heroPctChip: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },
  heroProgressTrack: {
    height: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.2)',
    overflow: 'hidden',
  },
  heroProgressFill: {
    height: '100%',
    borderRadius: 999,
  },
  heroDailyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 9,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.14)',
  },
  heroDailyPill: {
    backgroundColor: '#9FE870',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  kpiPair: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  miniKpi: {
    flex: 1,
    padding: 13,
    borderRadius: 14,
    borderWidth: 1,
  },
  alertCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 13,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 14,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  quickGrid: {
    flexDirection: 'row',
    gap: 9,
    marginBottom: 14,
  },
  quickTile: {
    flex: 1,
    minHeight: 78,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  quickIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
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
