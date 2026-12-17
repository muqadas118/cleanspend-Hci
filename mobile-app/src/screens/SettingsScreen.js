import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Switch, Modal, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useClearSpend } from '../store';
import {
  MobileHeader,
  ScreenScroll,
  Card,
  Badge,
  ProgressBar,
  InputField,
  PrimaryButton,
  TABULAR,
} from '../components/UI';

export default function SettingsScreen() {
  const { state, theme, goBack, resetTo, updateUser, resetDemo, showSnackbar } = useClearSpend();
  const { colors, fs } = theme;

  const [name, setName] = useState(state.user.name || '');
  const [email, setEmail] = useState(state.user.email || '');
  const [currency, setCurrency] = useState(state.user.currency || 'PKR');
  const [income, setIncome] = useState(String(state.user.monthlyIncome || 155000));
  const [resetModalOpen, setResetModalOpen] = useState(false);

  useEffect(() => {
    setName(state.user.name || '');
    setEmail(state.user.email || '');
    setCurrency(state.user.currency || 'PKR');
    setIncome(String(state.user.monthlyIncome || 155000));
  }, [state.user]);

  function handleSaveProfile() {
    if (name.trim().length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      showSnackbar('Enter a valid name and email address.');
      return;
    }
    const incNum = Math.round(Number(income) || state.user.monthlyIncome);
    updateUser({
      name: name.trim(),
      email: email.trim(),
      currency,
      monthlyIncome: incNum > 0 ? incNum : 155000,
    });
    showSnackbar(`Profile saved. Active currency: ${currency}.`);
  }

  function toggleDark(val) {
    updateUser({ theme: val ? 'dark' : 'light', highContrast: val ? false : state.user.highContrast });
    showSnackbar(val ? 'Switched to Dark Mode.' : 'Switched to Light Mode.');
  }

  function toggleHighContrast(val) {
    updateUser({ highContrast: val, theme: val ? 'light' : state.user.theme });
    showSnackbar(val ? 'WCAG AAA High-Contrast mode enabled.' : 'Standard contrast restored.');
  }

  function toggleLargeFont(val) {
    updateUser({ fontSize: val ? 'large' : 'normal' });
    showSnackbar(val ? 'Large readable typography (+13%) enabled.' : 'Standard font size restored.');
  }

  function confirmReset() {
    resetDemo();
    setResetModalOpen(false);
    showSnackbar('Workspace reset to default PKR demo data.');
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgCanvas }}>
      <MobileHeader
        title="Profile & Settings"
        subtitle="Currency, alerts & accessibility"
        onBack={goBack}
      />

      <ScreenScroll>
        {/* Profile & Currency Card */}
        <Card>
          <Text style={{ fontSize: fs(15), fontWeight: '800', color: colors.textPrimary, marginBottom: 12 }}>
            Account Profile &amp; Currency
          </Text>

          <InputField label="Full Name" required value={name} onChangeText={setName} />
          <InputField label="Email Address" required value={email} onChangeText={setEmail} keyboardType="email-address" />
          <InputField
            label="Expected Monthly Income"
            prefix={currency}
            value={income}
            onChangeText={(t) => setIncome(t.replace(/[^0-9]/g, ''))}
            keyboardType="numeric"
            inputStyle={TABULAR}
          />

          <Text style={{ fontSize: fs(13), fontWeight: '600', color: colors.textPrimary, marginBottom: 8 }}>
            Display Currency
          </Text>
          <View style={styles.chipRow}>
            {['PKR', 'USD', 'EUR'].map((cur) => {
              const active = currency === cur;
              return (
                <TouchableOpacity
                  key={cur}
                  onPress={() => setCurrency(cur)}
                  style={[
                    styles.choiceChip,
                    {
                      backgroundColor: active ? colors.primary : colors.bgCanvas,
                      borderColor: active ? colors.primary : colors.borderStrong,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: fs(13),
                      fontWeight: '700',
                      color: active ? colors.textOnPrimary : colors.textPrimary,
                    }}
                  >
                    {cur}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <PrimaryButton label="Save Profile Settings" icon="check" onPress={handleSaveProfile} />
        </Card>

        {/* Budget Alert Threshold */}
        <Card>
          <View style={[styles.rowBetween, { marginBottom: 10 }]}>
            <View>
              <Text style={{ fontSize: fs(15), fontWeight: '800', color: colors.textPrimary }}>
                Overspend Alert Trigger
              </Text>
              <Text style={{ fontSize: fs(12), color: colors.textMuted }}>
                Warn when any category reaches this %
              </Text>
            </View>
            <Badge label={`${state.user.alertThreshold}%`} tone="warn" />
          </View>

          <View style={styles.chipRow}>
            {[65, 75, 80, 85, 90].map((val) => {
              const active = state.user.alertThreshold === val;
              return (
                <TouchableOpacity
                  key={val}
                  onPress={() => {
                    updateUser({ alertThreshold: val });
                    showSnackbar(`Budget warnings set to trigger at ${val}%.`);
                  }}
                  style={[
                    styles.choiceChip,
                    {
                      backgroundColor: active ? colors.primarySoft : colors.bgCanvas,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      TABULAR,
                      {
                        fontSize: fs(12.5),
                        fontWeight: '700',
                        color: active ? colors.primary : colors.textSecondary,
                      },
                    ]}
                  >
                    {val}%
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Card>

        {/* Accessibility & Appearance Controls */}
        <Card>
          <Text style={{ fontSize: fs(15), fontWeight: '800', color: colors.textPrimary, marginBottom: 4 }}>
            Appearance &amp; Accessibility
          </Text>
          <Text style={{ fontSize: fs(12), color: colors.textMuted, marginBottom: 10 }}>
            Inclusive HCI readability and contrast controls
          </Text>

          <View style={[styles.toggleRow, { borderBottomColor: colors.border }]}>
            <View style={{ flex: 1, marginRight: 12 }}>
              <Text style={{ fontSize: fs(13.5), fontWeight: '700', color: colors.textPrimary }}>
                Dark Mode
              </Text>
              <Text style={{ fontSize: fs(11.5), color: colors.textMuted, marginTop: 2 }}>
                Low-glare dark appearance for night use
              </Text>
            </View>
            <Switch
              accessibilityLabel="Toggle Dark Mode"
              value={state.user.theme === 'dark'}
              onValueChange={toggleDark}
              trackColor={{ false: colors.borderStrong, true: colors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={[styles.toggleRow, { borderBottomColor: colors.border }]}>
            <View style={{ flex: 1, marginRight: 12 }}>
              <Text style={{ fontSize: fs(13.5), fontWeight: '700', color: colors.textPrimary }}>
                High-Contrast Mode (WCAG AAA)
              </Text>
              <Text style={{ fontSize: fs(11.5), color: colors.textMuted, marginTop: 2 }}>
                Maximum border sharpness and text contrast
              </Text>
            </View>
            <Switch
              accessibilityLabel="Toggle High-Contrast WCAG AAA Mode"
              value={Boolean(state.user.highContrast)}
              onValueChange={toggleHighContrast}
              trackColor={{ false: colors.borderStrong, true: colors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={[styles.toggleRow, { borderBottomWidth: 0, paddingBottom: 0 }]}>
            <View style={{ flex: 1, marginRight: 12 }}>
              <Text style={{ fontSize: fs(13.5), fontWeight: '700', color: colors.textPrimary }}>
                Large Readable Typography
              </Text>
              <Text style={{ fontSize: fs(11.5), color: colors.textMuted, marginTop: 2 }}>
                Scales text &amp; numbers up by 13% across all screens
              </Text>
            </View>
            <Switch
              accessibilityLabel="Toggle Large Readable Typography"
              value={state.user.fontSize === 'large'}
              onValueChange={toggleLargeFont}
              trackColor={{ false: colors.borderStrong, true: colors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          {/* Live Readability Preview */}
          <View
            style={{
              marginTop: 14,
              padding: 12,
              borderRadius: 10,
              backgroundColor: colors.bgCanvas,
              borderWidth: 1,
              borderColor: colors.border,
            }}
          >
            <View style={[styles.rowBetween, { marginBottom: 6 }]}>
              <Text style={{ fontSize: fs(10.5), fontWeight: '700', color: colors.textMuted, letterSpacing: 0.6 }}>
                LIVE READABILITY PREVIEW
              </Text>
              <Badge label="87% · Near Limit" tone="warn" />
            </View>
            <View style={[styles.rowBetween, { marginBottom: 7 }]}>
              <Text style={{ fontSize: fs(13.5), fontWeight: '700', color: colors.textPrimary }}>
                Groceries &amp; Dining
              </Text>
              <Text style={[TABULAR, { fontSize: fs(12.5), fontWeight: '800', color: colors.primary }]}>
                PKR 19,100 / 22,000
              </Text>
            </View>
            <ProgressBar pct={87} tone="warn" height={7} />
          </View>
        </Card>

        {/* Data Safety & Sign Out */}
        <Card>
          <Text style={{ fontSize: fs(15), fontWeight: '800', color: colors.textPrimary, marginBottom: 12 }}>
            Data &amp; Session
          </Text>
          <View style={{ gap: 10 }}>
            <PrimaryButton
              label="Reset Demo Data"
              variant="dangerSoft"
              icon="refresh-cw"
              onPress={() => setResetModalOpen(true)}
            />
            <PrimaryButton
              label="Sign Out to Login Screen"
              variant="secondary"
              icon="log-out"
              onPress={() => {
                updateUser({ loggedIn: false });
                resetTo('Login');
                showSnackbar('Signed out cleanly.');
              }}
            />
          </View>
        </Card>
      </ScreenScroll>

      {/* Confirmation Guard Modal (HCI Error Prevention) */}
      <Modal visible={resetModalOpen} transparent animationType="fade" onRequestClose={() => setResetModalOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: colors.bgSurface, borderColor: colors.borderStrong }]}>
            <View style={[styles.rowBetween, { marginBottom: 10 }]}>
              <Text style={{ fontSize: fs(16), fontWeight: '800', color: colors.textPrimary }}>
                Confirm Workspace Reset
              </Text>
              <TouchableOpacity onPress={() => setResetModalOpen(false)} style={{ padding: 6 }}>
                <Feather name="x" size={18} color={colors.textMuted} />
              </TouchableOpacity>
            </View>
            <Text style={{ fontSize: fs(13), color: colors.textSecondary, lineHeight: fs(20), marginBottom: 18 }}>
              Resetting ClearSpend restores the default pre-loaded PKR sample transactions, budgets, goals, and wallets. Continue?
            </Text>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <PrimaryButton label="Keep Data" variant="secondary" onPress={() => setResetModalOpen(false)} />
              <PrimaryButton label="Yes, Reset" variant="danger" onPress={confirmReset} style={{ flex: 1 }} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  chipRow: {
    flexDirection: 'row',
    gap: 7,
    marginBottom: 14,
  },
  choiceChip: {
    flex: 1,
    minHeight: 42,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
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
});
