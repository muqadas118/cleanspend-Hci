import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useClearSpend, currentMonthKey, formatMonthLabel } from '../store';
import { ScreenScroll, Card, Badge, ProgressBar, PrimaryButton, TABULAR } from '../components/UI';

export default function WelcomeScreen() {
  const { state, theme, navigate, resetTo, getMonthSummary, formatMoney, showSnackbar } =
    useClearSpend();
  const { colors, fs } = theme;
  const summary = getMonthSummary();
  const tone =
    summary.budgetPct >= 100
      ? 'danger'
      : summary.budgetPct >= state.user.alertThreshold
      ? 'warn'
      : 'safe';

  return (
    <ScreenScroll contentContainerStyle={{ paddingTop: 20, paddingBottom: 34 }}>
      {/* Brand Bar */}
      <View style={styles.brandRow}>
        <View style={[styles.brandMark, { backgroundColor: colors.primary }]}>
          <Feather name="book-open" size={18} color={colors.textOnPrimary} />
        </View>
        <View>
          <Text style={{ fontSize: fs(19), fontWeight: '800', color: colors.textPrimary, letterSpacing: -0.4 }}>
            ClearSpend
          </Text>
          <Text style={{ fontSize: fs(11), color: colors.textMuted }}>
            Warm Ledger · Personal Finance
          </Text>
        </View>
        <View style={{ marginLeft: 'auto' }}>
          <Badge label={state.user.currency} tone="safe" />
        </View>
      </View>

      {/* Editorial Hero */}
      <View style={{ marginTop: 22, marginBottom: 20 }}>
        <Badge label="Personal Expense & Budget App" tone="safe" style={{ marginBottom: 12 }} />
        <Text
          style={{
            fontSize: fs(30),
            fontWeight: '800',
            lineHeight: fs(36),
            color: colors.textPrimary,
            letterSpacing: -0.7,
            marginBottom: 10,
          }}
        >
          Know where every{' '}
          <Text style={{ color: colors.primary }}>rupee</Text> goes, before the month ends.
        </Text>
        <Text style={{ fontSize: fs(14), lineHeight: fs(21), color: colors.textSecondary }}>
          Track daily spending, prevent category overruns with real-time warnings, and plan monthly budgets cleanly on the go.
        </Text>
      </View>

      {/* Live Synced Ledger Snapshot */}
      <Card style={{ padding: 18 }}>
        <View style={styles.rowBetween}>
          <Text style={{ fontSize: fs(11), fontWeight: '700', color: colors.textMuted, letterSpacing: 0.8 }}>
            LIVE LEDGER PREVIEW
          </Text>
          <Text style={[TABULAR, { fontSize: fs(11), fontWeight: '600', color: colors.textSecondary }]}>
            {formatMonthLabel(currentMonthKey())}
          </Text>
        </View>

        <View style={[styles.rowBetween, { marginTop: 12, marginBottom: 12, alignItems: 'flex-end' }]}>
          <View>
            <Text style={{ fontSize: fs(11), color: colors.textMuted, fontWeight: '600' }}>
              Spent This Month
            </Text>
            <Text style={[TABULAR, { fontSize: fs(24), fontWeight: '800', color: colors.textPrimary, marginTop: 2 }]}>
              {formatMoney(summary.expense)}
            </Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Badge label={`${summary.budgetPct}% used`} tone={tone} />
            <Text style={[TABULAR, { fontSize: fs(11), color: colors.textMuted, marginTop: 4 }]}>
              of {formatMoney(summary.budget)} cap
            </Text>
          </View>
        </View>

        <ProgressBar pct={summary.budgetPct} tone={tone} height={10} />

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <View style={styles.featurePills}>
          {[
            { icon: 'shield', text: 'Proactive Alerts' },
            { icon: 'rotate-ccw', text: 'Instant Undo' },
            { icon: 'eye', text: 'WCAG Contrast' },
          ].map((item) => (
            <View key={item.text} style={styles.metaChip}>
              <Feather name={item.icon} size={13} color={colors.primary} />
              <Text style={{ fontSize: fs(11.5), color: colors.textSecondary, fontWeight: '600' }}>
                {item.text}
              </Text>
            </View>
          ))}
        </View>
      </Card>

      {/* Primary Actions */}
      <View style={{ gap: 10, marginTop: 4 }}>
        <PrimaryButton
          label="Create Free Budget"
          icon="arrow-right"
          onPress={() => navigate('SignUp')}
        />
        <PrimaryButton
          label="Sign In to Account"
          variant="secondary"
          icon="log-in"
          onPress={() => navigate('Login')}
        />
        <PrimaryButton
          label="Explore Pre-Loaded Demo"
          variant="ghost"
          icon="compass"
          onPress={() => {
            resetTo('Dashboard');
            showSnackbar(`Welcome back, ${state.user.name}!`);
          }}
        />
      </View>
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandMark: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  divider: {
    height: 1,
    marginVertical: 14,
  },
  featurePills: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
});
