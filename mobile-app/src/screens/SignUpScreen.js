import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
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

export default function SignUpScreen() {
  const { state, theme, navigate, goBack, resetTo, registerAccount, formatMoney, showSnackbar } =
    useClearSpend();
  const { colors, fs } = theme;

  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [currency, setCurrency] = useState('PKR');
  const [income, setIncome] = useState('150000');
  const [budget, setBudget] = useState('95000');
  const [threshold, setThreshold] = useState(80);
  const [errors, setErrors] = useState({});

  // Password strength calculation
  let pwScore = 0;
  if (password.length >= 6) pwScore += 35;
  if (password.length >= 10) pwScore += 25;
  if (/[0-9]/.test(password)) pwScore += 20;
  if (/[A-Z]/.test(password) || /[^A-Za-z0-9]/.test(password)) pwScore += 20;
  const pwTone = pwScore < 50 ? 'danger' : pwScore < 80 ? 'warn' : 'safe';
  const pwLabel = pwScore === 0 ? 'Min. 6 characters' : pwScore < 50 ? 'Weak' : pwScore < 80 ? 'Fair' : 'Strong';

  const incNum = Number(income) || 0;
  const budNum = Number(budget) || 0;
  const savings = incNum - budNum;
  const saveRate = incNum > 0 ? Math.round((savings / incNum) * 100) : 0;
  const saveTone = savings < 0 ? 'danger' : saveRate < 15 ? 'warn' : 'safe';

  function handleNextStep() {
    const nextErr = {};
    if (name.trim().length < 2) nextErr.name = 'Enter your full name (at least 2 characters).';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErr.email = 'Enter a valid email address.';
    } else if (
      Array.isArray(state.accounts) &&
      state.accounts.some((a) => a.email.toLowerCase() === email.trim().toLowerCase())
    ) {
      nextErr.email = 'This email is already registered. Please sign in instead.';
    }
    if (password.trim().length < 6) nextErr.password = 'Password must be at least 6 characters.';
    setErrors(nextErr);
    if (Object.keys(nextErr).length > 0) {
      showSnackbar('Please complete all required account fields.');
      return;
    }
    setStep(2);
  }

  function handleComplete() {
    const nextErr = {};
    if (incNum <= 0) nextErr.income = 'Monthly income must be greater than 0.';
    if (budNum <= 0) nextErr.budget = 'Monthly spending cap must be greater than 0.';
    setErrors(nextErr);
    if (Object.keys(nextErr).length > 0) return;

    const reg = registerAccount({
      name: name.trim(),
      email: email.trim(),
      password,
      currency,
      monthlyIncome: Math.round(incNum),
      monthlyBudget: Math.round(budNum),
      alertThreshold: threshold,
    });
    if (!reg.ok) {
      showSnackbar(reg.error);
      return;
    }
    resetTo('Dashboard');
    showSnackbar(`Welcome, ${reg.account.name}! Account saved offline.`);
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgCanvas }}>
      <MobileHeader
        title="Create Account"
        subtitle={`Step ${step} of 2 · ${step === 1 ? 'Account Details' : 'Monthly Budget Setup'}`}
        onBack={() => (step === 2 ? setStep(1) : goBack ? goBack() : navigate('Welcome'))}
      />

      <ScreenScroll>
        {/* Guided 2-Step Indicator */}
        <View style={styles.stepper}>
          {[
            { num: 1, label: 'Account Info' },
            { num: 2, label: 'Monthly Budget' },
          ].map((s) => {
            const active = step >= s.num;
            return (
              <View
                key={s.num}
                style={[
                  styles.stepCol,
                  { borderBottomColor: active ? colors.primary : colors.border },
                ]}
              >
                <View
                  style={[
                    styles.stepDot,
                    { backgroundColor: active ? colors.primary : colors.bgSubtle },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: fs(11),
                      fontWeight: '700',
                      color: active ? colors.textOnPrimary : colors.textSecondary,
                    }}
                  >
                    {s.num}
                  </Text>
                </View>
                <Text
                  style={{
                    fontSize: fs(12.5),
                    fontWeight: '700',
                    color: active ? colors.primary : colors.textMuted,
                  }}
                >
                  {s.label}
                </Text>
              </View>
            );
          })}
        </View>

        {step === 1 ? (
          <Card>
            <InputField
              label="Full Name"
              required
              value={name}
              onChangeText={(t) => {
                setName(t);
                if (errors.name) setErrors((e) => ({ ...e, name: null }));
              }}
              placeholder="e.g., Ayesha Khan"
              error={errors.name}
            />
            <InputField
              label="Email Address"
              required
              value={email}
              onChangeText={(t) => {
                setEmail(t);
                if (errors.email) setErrors((e) => ({ ...e, email: null }));
              }}
              placeholder="name@example.com"
              keyboardType="email-address"
              error={errors.email}
            />
            <InputField
              label="Password"
              required
              value={password}
              onChangeText={(t) => {
                setPassword(t);
                if (errors.password) setErrors((e) => ({ ...e, password: null }));
              }}
              placeholder="Create a strong password"
              secureTextEntry
              error={errors.password}
            />

            <View style={{ marginTop: -6, marginBottom: 16 }}>
              <View style={styles.rowBetween}>
                <Text style={{ fontSize: fs(11.5), color: colors.textMuted }}>Password strength</Text>
                <Text style={{ fontSize: fs(11.5), fontWeight: '700', color: colors.textSecondary }}>
                  {pwLabel}
                </Text>
              </View>
              <View style={{ marginTop: 6 }}>
                <ProgressBar pct={pwScore} tone={pwTone} height={6} />
              </View>
            </View>

            <PrimaryButton
              label="Continue to Budget Setup"
              icon="arrow-right"
              onPress={handleNextStep}
            />
          </Card>
        ) : (
          <Card>
            <Text style={{ fontSize: fs(13), fontWeight: '600', color: colors.textPrimary, marginBottom: 8 }}>
              Preferred Currency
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

            <InputField
              label="Expected Monthly Income"
              required
              prefix={currency}
              value={income}
              onChangeText={setIncome}
              keyboardType="numeric"
              error={errors.income}
              inputStyle={TABULAR}
            />

            <InputField
              label="Monthly Spending Cap"
              required
              prefix={currency}
              value={budget}
              onChangeText={setBudget}
              keyboardType="numeric"
              hint="Recommended: 60%–70% of income for healthy savings."
              error={errors.budget}
              inputStyle={TABULAR}
            />

            {/* Live Projected Savings Box */}
            <View
              style={[
                styles.savingsBox,
                {
                  backgroundColor:
                    saveTone === 'danger'
                      ? colors.dangerSoft
                      : saveTone === 'warn'
                      ? colors.accentSoft
                      : colors.primarySoft,
                  borderColor:
                    saveTone === 'danger'
                      ? colors.dangerBorder
                      : saveTone === 'warn'
                      ? colors.accentBorder
                      : colors.primaryBorder,
                },
              ]}
            >
              <View style={styles.rowBetween}>
                <Text style={{ fontSize: fs(11), fontWeight: '700', color: colors.textSecondary }}>
                  PROJECTED MONTHLY SAVINGS
                </Text>
                <Badge label={`${saveRate}%`} tone={saveTone} />
              </View>
              <Text style={[TABULAR, { fontSize: fs(20), fontWeight: '800', color: colors.textPrimary, marginTop: 4 }]}>
                {formatMoney(savings, currency)} / mo
              </Text>
              <Text style={{ fontSize: fs(12), color: colors.textSecondary, marginTop: 3 }}>
                {savings < 0
                  ? 'Warning: Your planned cap exceeds expected income.'
                  : saveRate < 15
                  ? 'Tight margin — consider lowering discretionary limits.'
                  : 'Healthy monthly savings buffer configured.'}
              </Text>
            </View>

            {/* Early Alert Threshold */}
            <View style={{ marginBottom: 18 }}>
              <View style={styles.rowBetween}>
                <Text style={{ fontSize: fs(13), fontWeight: '600', color: colors.textPrimary }}>
                  Overspend Warning Alert
                </Text>
                <Text style={[TABULAR, { fontSize: fs(13), fontWeight: '700', color: colors.primary }]}>
                  At {threshold}%
                </Text>
              </View>
              <View style={[styles.chipRow, { marginTop: 8, marginBottom: 0 }]}>
                {[70, 75, 80, 85, 90].map((val) => {
                  const active = threshold === val;
                  return (
                    <TouchableOpacity
                      key={val}
                      onPress={() => setThreshold(val)}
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
            </View>

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <PrimaryButton label="Back" variant="secondary" onPress={() => setStep(1)} />
              <PrimaryButton
                label="Launch Dashboard"
                icon="check"
                onPress={handleComplete}
                style={{ flex: 1 }}
              />
            </View>
          </Card>
        )}
      </ScreenScroll>
    </View>
  );
}

const styles = StyleSheet.create({
  stepper: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  stepCol: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingBottom: 10,
    borderBottomWidth: 2,
  },
  stepDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  chipRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  choiceChip: {
    flex: 1,
    minHeight: 44,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  savingsBox: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 16,
  },
});
