import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useClearSpend } from '../store';
import {
  MobileHeader,
  ScreenScroll,
  Card,
  InputField,
  PrimaryButton,
  TABULAR,
} from '../components/UI';

export default function LoginScreen() {
  const {
    state,
    theme,
    navigate,
    goBack,
    resetTo,
    updateUser,
    authenticate,
    getTotalBalance,
    formatMoney,
    showSnackbar,
  } = useClearSpend();
  const { colors, fs } = theme;

  const [email, setEmail] = useState(state.user.email || 'ayesha.khan@clearspend.pk');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');

  function handleSignIn() {
    setAuthError('');
    const nextErr = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErr.email = 'Please enter a valid email address.';
    }
    if (password.trim().length < 6) {
      nextErr.password = 'Password must be at least 6 characters.';
    }
    setErrors(nextErr);
    if (Object.keys(nextErr).length > 0) {
      showSnackbar('Please fix the highlighted fields to sign in.');
      return;
    }

    const res = authenticate(email.trim(), password);
    if (!res.ok) {
      setAuthError(res.error);
      showSnackbar('Sign in failed: check your credentials.');
      return;
    }

    resetTo('Dashboard');
    showSnackbar(`Signed in as ${res.account.name}.`);
  }

  function handleDemoSignIn() {
    updateUser({ loggedIn: true });
    resetTo('Dashboard');
    showSnackbar(`Welcome back, ${state.user.name}!`);
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgCanvas }}>
      <MobileHeader
        title="Sign In"
        subtitle="Access your ClearSpend ledger"
        onBack={() => (goBack ? goBack() : navigate('Welcome'))}
      />

      <ScreenScroll>
        {/* Forest Editorial Banner */}
        <View style={[styles.forestCard, { backgroundColor: colors.primary }]}>
          <Text style={{ fontSize: fs(11), fontWeight: '700', color: 'rgba(255,255,255,0.75)', letterSpacing: 0.8 }}>
            CALM PERSONAL FINANCE
          </Text>
          <Text style={{ fontSize: fs(19), fontWeight: '700', color: '#FFFFFF', marginTop: 6, lineHeight: fs(25) }}>
            A clear budget turns financial stress into quiet confidence.
          </Text>
          <View style={styles.statRow}>
            <View style={styles.statBox}>
              <Text style={[TABULAR, { fontSize: fs(14), fontWeight: '800', color: '#FFFFFF' }]}>
                {formatMoney(getTotalBalance())}
              </Text>
              <Text style={{ fontSize: fs(11), color: 'rgba(255,255,255,0.78)' }}>
                4 active wallets
              </Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[TABULAR, { fontSize: fs(14), fontWeight: '800', color: '#FFFFFF' }]}>
                {state.user.alertThreshold}% Alerts
              </Text>
              <Text style={{ fontSize: fs(11), color: 'rgba(255,255,255,0.78)' }}>
                Overspend guard
              </Text>
            </View>
          </View>
        </View>

        <Card>
          {!!authError && (
            <View
              style={{
                padding: 11,
                borderRadius: 10,
                backgroundColor: colors.dangerSoft,
                borderWidth: 1,
                borderColor: colors.dangerBorder,
                marginBottom: 14,
              }}
            >
              <Text style={{ fontSize: fs(12.5), fontWeight: '600', color: colors.danger }}>
                {authError}
              </Text>
            </View>
          )}

          <InputField
            label="Email Address"
            required
            value={email}
            onChangeText={(t) => {
              setEmail(t);
              setAuthError('');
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
            placeholder="Enter password (min. 6 chars)"
            secureTextEntry={!showPw}
            error={errors.password}
            rightElement={
              <TouchableOpacity
                onPress={() => setShowPw((p) => !p)}
                accessibilityRole="button"
                accessibilityLabel={showPw ? 'Hide password' : 'Show password'}
                style={styles.eyeBtn}
              >
                <Feather name={showPw ? 'eye-off' : 'eye'} size={18} color={colors.textMuted} />
              </TouchableOpacity>
            }
          />

          <PrimaryButton
            label="Sign In to Dashboard"
            icon="log-in"
            onPress={handleSignIn}
            style={{ marginBottom: 10 }}
          />
          <PrimaryButton
            label="Continue with Demo Account"
            variant="secondary"
            onPress={handleDemoSignIn}
          />
        </Card>

        <View style={styles.footerRow}>
          <Text style={{ fontSize: fs(13), color: colors.textSecondary }}>
            New to ClearSpend?{' '}
          </Text>
          <TouchableOpacity onPress={() => navigate('SignUp')} style={{ minHeight: 34, justifyContent: 'center' }}>
            <Text style={{ fontSize: fs(13), fontWeight: '700', color: colors.primary }}>
              Create Budget Account
            </Text>
          </TouchableOpacity>
        </View>
      </ScreenScroll>
    </View>
  );
}

const styles = StyleSheet.create({
  forestCard: {
    borderRadius: 14,
    padding: 18,
    marginBottom: 14,
  },
  statRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  statBox: {
    flex: 1,
    padding: 10,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  eyeBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
});
