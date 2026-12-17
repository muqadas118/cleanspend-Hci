import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useClearSpend, currentMonthKey } from '../store';
import { MobileHeader, ScreenScroll, Card, Badge, PrimaryButton, TABULAR } from '../components/UI';

export default function MoreScreen() {
  const { theme, navigate, state, formatMoney, getTotalBalance } = useClearSpend();
  const { colors, fs } = theme;
  const [helpOpen, setHelpOpen] = useState(false);

  const mk = currentMonthKey();
  const dueBills = state.bills.filter((b) => b.paidMonth !== mk).length;

  const modules = [
    {
      key: 'Analytics',
      title: 'Analytics & Insights',
      sub: 'Category donut, bar comparison & 6-month trend',
      icon: 'bar-chart-2',
    },
    {
      key: 'Goals',
      title: 'Savings Goals',
      sub: `${state.goals.length} active targets & wallet funding`,
      icon: 'target',
    },
    {
      key: 'Bills',
      title: 'Recurring Bills & Reminders',
      sub: `${dueBills} pending bill${dueBills === 1 ? '' : 's'} this month`,
      icon: 'calendar',
      badge: dueBills > 0 ? `${dueBills} Due` : 'All Paid',
      badgeTone: dueBills > 0 ? 'warn' : 'safe',
    },
    {
      key: 'Wallets',
      title: 'Wallets & Transfers',
      sub: `${state.wallets.length} accounts · ${formatMoney(getTotalBalance())}`,
      icon: 'credit-card',
    },
    {
      key: 'Settings',
      title: 'Profile & Accessibility Settings',
      sub: 'Currency, Dark Theme, High-Contrast & Large Text',
      icon: 'settings',
    },
  ];

  const tips = [
    {
      icon: 'alert-triangle',
      color: colors.accent,
      title: 'Proactive Budget Alerts',
      body: `ClearSpend warns you as soon as any spending category crosses ${state.user.alertThreshold}% of its monthly limit, and shows a live preview while adding expenses.`,
    },
    {
      icon: 'rotate-ccw',
      color: colors.primary,
      title: 'Instant Undo Safety Net',
      body: 'Accidentally deleted a transaction, paid a bill early, or transferred the wrong amount? Tap UNDO on the bottom snackbar to reverse it cleanly.',
    },
    {
      icon: 'eye',
      color: '#115E59',
      title: 'Display & Accessibility',
      body: 'Open Settings anytime to switch between Light Mode, Dark Mode, WCAG AAA High-Contrast view, and +13% Larger Text.',
    },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgCanvas }}>
      <MobileHeader
        title="Planning & Account"
        subtitle="All ClearSpend mobile modules"
        rightAction={
          <TouchableOpacity
            onPress={() => setHelpOpen(true)}
            accessibilityRole="button"
            accessibilityLabel="Open Help and Quick Tips"
            style={[styles.helpHeaderBtn, { backgroundColor: colors.bgCanvas, borderColor: colors.border }]}
          >
            <Feather name="help-circle" size={16} color={colors.primary} />
            <Text style={{ fontSize: fs(12), fontWeight: '700', color: colors.primary }}>Help</Text>
          </TouchableOpacity>
        }
      />
      <ScreenScroll>
        <Card style={{ backgroundColor: colors.primarySoft, borderColor: colors.primaryBorder }}>
          <Text style={{ fontSize: fs(11), fontWeight: '700', color: colors.primary, letterSpacing: 0.7 }}>
            SIGNED IN ACCOUNT
          </Text>
          <Text style={{ fontSize: fs(17), fontWeight: '800', color: colors.textPrimary, marginTop: 4 }}>
            {state.user.name}
          </Text>
          <Text style={[TABULAR, { fontSize: fs(12.5), color: colors.textSecondary, marginTop: 2 }]}>
            {state.user.email} · {state.user.currency} Ledger
          </Text>
        </Card>

        <Card style={{ paddingVertical: 4, paddingHorizontal: 14 }}>
          {modules.map((m, i) => (
            <TouchableOpacity
              key={m.key}
              onPress={() => navigate(m.key)}
              accessibilityRole="button"
              accessibilityLabel={m.title}
              activeOpacity={0.75}
              style={[
                styles.item,
                i < modules.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border },
              ]}
            >
              <View style={[styles.iconBox, { backgroundColor: colors.bgCanvas, borderColor: colors.border }]}>
                <Feather name={m.icon} size={18} color={colors.primary} />
              </View>
              <View style={{ flex: 1, marginHorizontal: 12 }}>
                <Text style={{ fontSize: fs(14), fontWeight: '700', color: colors.textPrimary }}>
                  {m.title}
                </Text>
                <Text style={{ fontSize: fs(12), color: colors.textMuted, marginTop: 2 }}>
                  {m.sub}
                </Text>
              </View>
              {m.badge ? <Badge label={m.badge} tone={m.badgeTone} style={{ marginRight: 6 }} /> : null}
              <Feather name="chevron-right" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          ))}
        </Card>

        {/* Dedicated Help & Quick Tips Entry */}
        <Card style={{ paddingVertical: 4, paddingHorizontal: 14 }}>
          <TouchableOpacity
            onPress={() => setHelpOpen(true)}
            activeOpacity={0.75}
            style={styles.item}
            accessibilityRole="button"
          >
            <View style={[styles.iconBox, { backgroundColor: colors.accentSoft, borderColor: colors.accentBorder }]}>
              <Feather name="help-circle" size={18} color={colors.accent} />
            </View>
            <View style={{ flex: 1, marginHorizontal: 12 }}>
              <Text style={{ fontSize: fs(14), fontWeight: '700', color: colors.textPrimary }}>
                Help &amp; Quick Tips
              </Text>
              <Text style={{ fontSize: fs(12), color: colors.textMuted, marginTop: 2 }}>
                How budget alerts, Undo snackbar, and accessibility work
              </Text>
            </View>
            <Feather name="chevron-right" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        </Card>
      </ScreenScroll>

      {/* Help & Tips Modal (Nielsen's Help & Documentation Heuristic) */}
      <Modal visible={helpOpen} transparent animationType="fade" onRequestClose={() => setHelpOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: colors.bgSurface, borderColor: colors.borderStrong }]}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={{ fontSize: fs(16), fontWeight: '800', color: colors.textPrimary }}>
                  Help &amp; Quick Tips
                </Text>
                <Text style={{ fontSize: fs(12), color: colors.textMuted, marginTop: 1 }}>
                  Getting the most out of ClearSpend
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setHelpOpen(false)}
                accessibilityLabel="Close Help"
                style={{ width: 36, height: 36, alignItems: 'center', justifyContent: 'center' }}
              >
                <Feather name="x" size={18} color={colors.textMuted} />
              </TouchableOpacity>
            </View>

            <View style={{ gap: 10, marginBottom: 16 }}>
              {tips.map((tip) => (
                <View
                  key={tip.title}
                  style={[styles.tipCard, { backgroundColor: colors.bgCanvas, borderColor: colors.border }]}
                >
                  <View style={[styles.tipIcon, { backgroundColor: colors.bgSurface, borderColor: colors.border }]}>
                    <Feather name={tip.icon} size={16} color={tip.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: fs(13), fontWeight: '700', color: colors.textPrimary }}>
                      {tip.title}
                    </Text>
                    <Text style={{ fontSize: fs(12), color: colors.textSecondary, marginTop: 3, lineHeight: fs(18) }}>
                      {tip.body}
                    </Text>
                  </View>
                </View>
              ))}
            </View>

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <PrimaryButton
                label="Accessibility"
                variant="secondary"
                onPress={() => {
                  setHelpOpen(false);
                  navigate('Settings');
                }}
              />
              <PrimaryButton label="Got It" icon="check" onPress={() => setHelpOpen(false)} style={{ flex: 1 }} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  helpHeaderBtn: {
    minHeight: 38,
    paddingHorizontal: 12,
    borderRadius: 9,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 64,
    paddingVertical: 10,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(26,29,26,0.52)',
    justifyContent: 'center',
    padding: 18,
  },
  modalCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 18,
    maxWidth: 400,
    width: '100%',
    alignSelf: 'center',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 11,
    borderRadius: 11,
    borderWidth: 1,
  },
  tipIcon: {
    width: 34,
    height: 34,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
});
