import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Svg, {
  Defs,
  LinearGradient,
  RadialGradient,
  Stop,
  Ellipse,
  Path,
  Rect,
  G,
  Text as SvgText,
} from 'react-native-svg';
import { Feather } from '@expo/vector-icons';
import { useClearSpend, currentMonthKey, formatMonthLabel } from '../store';
import { ScreenScroll, Card, Badge, ProgressBar, PrimaryButton, TABULAR } from '../components/UI';

function MobileSavingsJarArt({ droppedCount }) {
  const scaleBoost = droppedCount > 0 ? 1.03 : 1;
  return (
    <Svg width={186} height={198} viewBox="0 0 280 300">
      <Defs>
        <LinearGradient id="mGlassBody" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
          <Stop offset="40%" stopColor="#E6F5EC" stopOpacity="0.6" />
          <Stop offset="100%" stopColor="#9AC9AE" stopOpacity="0.65" />
        </LinearGradient>
        <LinearGradient id="mWoodRing" x1="0%" y1="0%" x2="100%" y2="0%">
          <Stop offset="0%" stopColor="#9C7139" />
          <Stop offset="35%" stopColor="#E3BE83" />
          <Stop offset="100%" stopColor="#855D2B" />
        </LinearGradient>
        <LinearGradient id="mCoinTop" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#FFF5BD" />
          <Stop offset="55%" stopColor="#F2C029" />
          <Stop offset="100%" stopColor="#C4890E" />
        </LinearGradient>
        <LinearGradient id="mCoinEdge" x1="0%" y1="0%" x2="100%" y2="0%">
          <Stop offset="0%" stopColor="#9A6708" />
          <Stop offset="50%" stopColor="#E0AA1B" />
          <Stop offset="100%" stopColor="#855606" />
        </LinearGradient>
        <RadialGradient id="mLeafMain" cx="30%" cy="25%" r="75%">
          <Stop offset="0%" stopColor="#B8F07A" />
          <Stop offset="50%" stopColor="#2E945B" />
          <Stop offset="100%" stopColor="#0F5132" />
        </RadialGradient>
        <RadialGradient id="mLeafBright" cx="30%" cy="22%" r="75%">
          <Stop offset="0%" stopColor="#D9F99D" />
          <Stop offset="55%" stopColor="#48B372" />
          <Stop offset="100%" stopColor="#15673E" />
        </RadialGradient>
      </Defs>

      {/* Isometric Floating Disc */}
      <Ellipse cx="140" cy="272" rx="92" ry="19" fill="#CFE4D6" />
      <Ellipse cx="140" cy="267" rx="92" ry="19" fill="#F4FAF5" stroke="#B7D7C2" strokeWidth="1.5" />
      <Ellipse cx="140" cy="267" rx="68" ry="12" fill="#DDEEE2" />

      {/* Growing 3D Money-Plant Sprout */}
      <G transform={`scale(${scaleBoost})`} origin="140, 140">
        <Path d="M 140 160 C 139 124, 142 96, 140 62" fill="none" stroke="#197247" strokeWidth="7.5" strokeLinecap="round" />
        <Path d="M 139 102 C 108 98, 84 72, 92 52 C 110 44, 136 66, 139 98 Z" fill="url(#mLeafMain)" />
        <Path d="M 141 96 C 172 90, 198 62, 188 42 C 168 35, 143 60, 141 92 Z" fill="url(#mLeafBright)" />
        <Path d="M 140 66 C 127 46, 132 22, 142 18 C 154 24, 155 48, 140 66 Z" fill="url(#mLeafBright)" />
        <Path d="M 96 34 L 98.5 40 L 104.5 42.5 L 98.5 45 L 96 51 L 93.5 45 L 87.5 42.5 L 93.5 40 Z" fill="#EAB308" />
        <Path d="M 190 24 L 191.8 28.2 L 196 30 L 191.8 31.8 L 190 36 L 188.2 31.8 L 184 30 L 188.2 28.2 Z" fill="#9FE870" />
      </G>

      {/* Back Rim & Glass Jar Body */}
      <Ellipse cx="140" cy="116" rx="46" ry="12" fill="#D5EBDD" stroke="#9AC9AE" strokeWidth="1.5" />
      <Path
        d="M 94 118 C 72 134, 68 176, 72 222 C 75 250, 96 266, 140 266 C 184 266, 205 250, 208 222 C 212 176, 208 134, 186 118 Z"
        fill="url(#mGlassBody)"
        stroke="#8EC2A4"
        strokeWidth="2"
      />

      {/* Stacked 3D Golden PKR Coins */}
      <Path d="M 88 232 L 88 242 A 24 8 0 0 0 136 242 L 136 232 Z" fill="url(#mCoinEdge)" />
      <Ellipse cx="112" cy="232" rx="24" ry="8" fill="url(#mCoinTop)" stroke="#FFE58F" strokeWidth="1" />
      <Path d="M 88 218 L 88 228 A 24 8 0 0 0 136 228 L 136 218 Z" fill="url(#mCoinEdge)" />
      <Ellipse cx="112" cy="218" rx="24" ry="8" fill="url(#mCoinTop)" stroke="#FFE58F" strokeWidth="1" />

      <Path d="M 142 234 L 142 244 A 24 8 0 0 0 190 244 L 190 234 Z" fill="url(#mCoinEdge)" />
      <Ellipse cx="166" cy="234" rx="24" ry="8" fill="url(#mCoinTop)" stroke="#FFE58F" strokeWidth="1" />
      <Path d="M 142 220 L 142 230 A 24 8 0 0 0 190 230 L 190 220 Z" fill="url(#mCoinEdge)" />
      <Ellipse cx="166" cy="220" rx="24" ry="8" fill="url(#mCoinTop)" stroke="#FFE58F" strokeWidth="1" />
      <Path d="M 142 206 L 142 216 A 24 8 0 0 0 190 216 L 190 206 Z" fill="url(#mCoinEdge)" />
      <Ellipse cx="166" cy="206" rx="24" ry="8" fill="url(#mCoinTop)" stroke="#FFE58F" strokeWidth="1" />

      <Path d="M 114 242 L 114 252 A 26 8.5 0 0 0 166 252 L 166 242 Z" fill="url(#mCoinEdge)" />
      <Ellipse cx="140" cy="242" rx="26" ry="8.5" fill="url(#mCoinTop)" stroke="#FFE58F" strokeWidth="1" />
      <Path d="M 114 228 L 114 238 A 26 8.5 0 0 0 166 238 L 166 228 Z" fill="url(#mCoinEdge)" />
      <Ellipse cx="140" cy="228" rx="26" ry="8.5" fill="url(#mCoinTop)" stroke="#FFE58F" strokeWidth="1" />
      <Path d="M 114 214 L 114 224 A 26 8.5 0 0 0 166 224 L 166 214 Z" fill="url(#mCoinEdge)" />
      <Ellipse cx="140" cy="214" rx="26" ry="8.5" fill="url(#mCoinTop)" stroke="#FFF5BD" strokeWidth="1.2" />
      <SvgText x="140" y="217" textAnchor="middle" fill="#6E4404" fontSize="9.5" fontWeight="800">
        PKR
      </SvgText>

      {/* Savings Tag & Glass Gloss */}
      <Rect x="104" y="156" width="72" height="23" rx="8" fill="#0F5132" opacity="0.92" />
      <SvgText x="140" y="171" textAnchor="middle" fill="#DDF9A8" fontSize="10" fontWeight="800">
        SAVINGS
      </SvgText>
      <Path d="M 88 136 C 79 162, 79 204, 85 234" fill="none" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" opacity="0.65" />
      <Path d="M 194 146 C 200 172, 199 204, 193 226" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.4" />

      {/* Natural Wood Collar */}
      <Path d="M 94 114 L 94 128 A 46 12 0 0 0 186 128 L 186 114 Z" fill="url(#mWoodRing)" stroke="#8A612C" strokeWidth="1" />
      <Ellipse cx="140" cy="114" rx="46" ry="11" fill="none" stroke="#E6F5EC" strokeWidth="3" />
    </Svg>
  );
}

export default function WelcomeScreen() {
  const { state, theme, navigate, resetTo, getMonthSummary, formatMoney, showSnackbar } =
    useClearSpend();
  const { colors, fs } = theme;
  const [droppedCoins, setDroppedCoins] = useState(0);

  const summary = getMonthSummary();
  const tone =
    summary.budgetPct >= 100
      ? 'danger'
      : summary.budgetPct >= state.user.alertThreshold
      ? 'warn'
      : 'safe';

  function handleTapJar() {
    const next = droppedCoins + 500;
    setDroppedCoins(next);
    showSnackbar(`+${formatMoney(500)} dropped into your savings jar!`);
  }

  return (
    <ScreenScroll contentContainerStyle={{ paddingTop: 16, paddingBottom: 34 }}>
      {/* Clean Brand Bar */}
      <View style={styles.brandRow}>
        <View style={[styles.brandMark, { backgroundColor: colors.primary }]}>
          <Feather name="book-open" size={18} color={colors.textOnPrimary} />
        </View>
        <View>
          <Text style={{ fontSize: fs(19), fontWeight: '800', color: colors.textPrimary, letterSpacing: -0.4 }}>
            ClearSpend
          </Text>
          <Text style={{ fontSize: fs(11), color: colors.textMuted }}>
            Personal Expense &amp; Budget Planner
          </Text>
        </View>
        <View style={{ marginLeft: 'auto' }}>
          <Badge label={state.user.currency} tone="safe" />
        </View>
      </View>

      {/* Interactive 3D Glass Savings Jar Showcase Card */}
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={handleTapJar}
        accessibilityRole="button"
        accessibilityLabel="Tap savings jar to drop a coin"
        style={[
          styles.jarShowcase,
          {
            backgroundColor: colors.primarySoft,
            borderColor: colors.primaryBorder,
          },
        ]}
      >
        <MobileSavingsJarArt droppedCount={droppedCoins} />
        <View
          style={[
            styles.jarMicroBar,
            { backgroundColor: colors.bgSurface, borderColor: colors.border },
          ]}
        >
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: fs(12), fontWeight: '700', color: colors.textPrimary }}>
              Tap savings jar to drop a coin
            </Text>
            <Text style={[TABULAR, { fontSize: fs(11), color: colors.textMuted }]}>
              Savings boost: {formatMoney(droppedCoins)} dropped
            </Text>
          </View>
          <Badge label={`+${formatMoney(500)}`} tone="safe" />
        </View>
      </TouchableOpacity>

      {/* Humanized Headline */}
      <View style={{ marginBottom: 16 }}>
        <Text
          style={{
            fontSize: fs(26),
            fontWeight: '800',
            lineHeight: fs(32),
            color: colors.textPrimary,
            letterSpacing: -0.6,
            marginBottom: 8,
          }}
        >
          Keep every <Text style={{ color: colors.primary }}>rupee</Text> in sight, before the month slips away.
        </Text>
        <Text style={{ fontSize: fs(13.5), lineHeight: fs(20), color: colors.textSecondary }}>
          Log daily expenses in seconds, spot overspending early, and grow your monthly savings—all offline and private.
        </Text>
      </View>

      {/* Compact Live Budget Snapshot */}
      <Card style={{ padding: 15 }}>
        <View style={styles.rowBetween}>
          <Text style={{ fontSize: fs(10.5), fontWeight: '700', color: colors.textMuted, letterSpacing: 0.7 }}>
            {formatMonthLabel(currentMonthKey()).toUpperCase()}
          </Text>
          <Badge label={`${summary.budgetPct}% used`} tone={tone} />
        </View>

        <View style={[styles.rowBetween, { marginTop: 8, marginBottom: 10, alignItems: 'baseline' }]}>
          <Text style={[TABULAR, { fontSize: fs(20), fontWeight: '800', color: colors.textPrimary }]}>
            {formatMoney(summary.expense)}
          </Text>
          <Text style={[TABULAR, { fontSize: fs(12), color: colors.textMuted }]}>
            of {formatMoney(summary.budget)} limit
          </Text>
        </View>

        <ProgressBar pct={summary.budgetPct} tone={tone} height={8} />
      </Card>

      {/* Actions */}
      <View style={{ gap: 10 }}>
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
    marginBottom: 14,
  },
  brandMark: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  jarShowcase: {
    borderRadius: 20,
    borderWidth: 1,
    paddingTop: 10,
    paddingBottom: 12,
    paddingHorizontal: 14,
    alignItems: 'center',
    marginBottom: 16,
  },
  jarMicroBar: {
    width: '100%',
    marginTop: 6,
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
