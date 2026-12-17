import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  StyleSheet,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useClearSpend } from '../store';

export const TABULAR = { fontVariant: ['tabular-nums'] };

export function PhoneShell({ children }) {
  const { theme } = useClearSpend();
  const { width, height } = useWindowDimensions();
  const isDesktopWeb = Platform.OS === 'web' && width > 560;

  if (!isDesktopWeb) {
    return (
      <View style={[styles.fullFlex, { backgroundColor: theme.colors.bgCanvas }]}>
        {children}
      </View>
    );
  }

  const frameHeight = Math.min(height - 32, 860);

  return (
    <View style={[styles.webBackdrop, { backgroundColor: '#E4EBE6' }]}>
      <View
        style={[
          styles.phoneFrame,
          {
            height: frameHeight,
            backgroundColor: theme.colors.bgCanvas,
            borderColor: '#C4D0C7',
          },
        ]}
      >
        {/* Subtle Mobile Status Bar Header on Desktop Preview */}
        <View
          style={[
            styles.mockStatusBar,
            {
              backgroundColor: theme.colors.bgCanvas,
              borderBottomColor: theme.colors.border,
            },
          ]}
        >
          <Text style={[styles.mockTime, TABULAR, { color: theme.colors.textPrimary }]}>
            9:41
          </Text>
          <View style={[styles.mockPill, { backgroundColor: '#C8D3CB' }]} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Feather name="wifi" size={12} color={theme.colors.textSecondary} />
            <Feather name="battery" size={14} color={theme.colors.textSecondary} />
          </View>
        </View>
        <View style={styles.fullFlex}>{children}</View>
      </View>
    </View>
  );
}

export function MobileHeader({ title, subtitle, onBack, rightAction }) {
  const { theme } = useClearSpend();
  const { colors, fs } = theme;

  return (
    <View style={[styles.headerRow, { borderBottomColor: colors.border, backgroundColor: colors.bgSurface }]}>
      <View style={styles.headerLeft}>
        {onBack && (
          <TouchableOpacity
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={[styles.iconTouch, { borderColor: colors.border, backgroundColor: colors.bgCanvas }]}
          >
            <Feather name="arrow-left" size={19} color={colors.textPrimary} />
          </TouchableOpacity>
        )}
        <View style={{ flex: 1 }}>
          <Text
            numberOfLines={1}
            style={{
              fontSize: fs(18),
              fontWeight: '700',
              color: colors.textPrimary,
              letterSpacing: -0.3,
            }}
          >
            {title}
          </Text>
          {!!subtitle && (
            <Text numberOfLines={1} style={{ fontSize: fs(12), color: colors.textMuted, marginTop: 1 }}>
              {subtitle}
            </Text>
          )}
        </View>
      </View>
      {rightAction ? <View>{rightAction}</View> : null}
    </View>
  );
}

export function Card({ children, style }) {
  const { theme } = useClearSpend();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.bgSurface,
          borderColor: theme.colors.border,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function Badge({ label, tone = 'neutral', style }) {
  const { theme } = useClearSpend();
  const { colors, fs } = theme;

  const palette = {
    safe: { bg: colors.primarySoft, fg: colors.primary, bd: colors.primaryBorder },
    warn: { bg: colors.accentSoft, fg: colors.accent, bd: colors.accentBorder },
    danger: { bg: colors.dangerSoft, fg: colors.danger, bd: colors.dangerBorder },
    neutral: { bg: colors.bgSubtle, fg: colors.textSecondary, bd: colors.border },
  }[tone] || { bg: colors.bgSubtle, fg: colors.textSecondary, bd: colors.border };

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: palette.bg, borderColor: palette.bd },
        style,
      ]}
    >
      <Text style={[TABULAR, { fontSize: fs(11), fontWeight: '700', color: palette.fg }]}>
        {label}
      </Text>
    </View>
  );
}

export function ProgressBar({ pct = 0, tone = 'safe', height = 9, colorOverride }) {
  const { theme } = useClearSpend();
  const { colors } = theme;
  const clamped = Math.min(100, Math.max(0, Number(pct) || 0));

  const fill =
    colorOverride ||
    (tone === 'danger'
      ? '#C03939'
      : tone === 'warn'
      ? '#E2A422'
      : '#248257');

  const webGrad =
    !colorOverride && Platform.OS === 'web'
      ? tone === 'danger'
        ? { backgroundImage: 'linear-gradient(90deg, #A62626 0%, #D9534F 100%)' }
        : tone === 'warn'
        ? { backgroundImage: 'linear-gradient(90deg, #C78714 0%, #E6A924 65%, #F4C84A 100%)' }
        : { backgroundImage: 'linear-gradient(90deg, #0F5132 0%, #248257 62%, #52B788 100%)' }
      : null;

  return (
    <View
      style={{
        width: '100%',
        height,
        borderRadius: 999,
        backgroundColor: colors.bgSubtle,
        overflow: 'hidden',
      }}
    >
      <View
        style={[
          {
            width: `${clamped}%`,
            height: '100%',
            borderRadius: 999,
            backgroundColor: fill,
          },
          webGrad,
        ]}
      />
    </View>
  );
}

export function PrimaryButton({ label, onPress, icon, variant = 'primary', style, disabled }) {
  const { theme } = useClearSpend();
  const { colors, fs } = theme;

  const map = {
    primary: { bg: colors.primary, fg: colors.textOnPrimary, bd: colors.primary },
    secondary: { bg: colors.bgSurface, fg: colors.textPrimary, bd: colors.borderStrong },
    ghost: { bg: 'transparent', fg: colors.textSecondary, bd: 'transparent' },
    danger: { bg: colors.danger, fg: '#FFFFFF', bd: colors.danger },
    dangerSoft: { bg: colors.dangerSoft, fg: colors.danger, bd: colors.dangerBorder },
  }[variant];

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[
        styles.btn,
        {
          backgroundColor: map.bg,
          borderColor: map.bd,
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
    >
      {icon ? <Feather name={icon} size={17} color={map.fg} /> : null}
      <Text style={{ fontSize: fs(14), fontWeight: '700', color: map.fg }}>{label}</Text>
    </TouchableOpacity>
  );
}

export function InputField({
  label,
  required,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  secureTextEntry,
  error,
  hint,
  prefix,
  rightElement,
  multiline,
  inputStyle,
  inputRef,
}) {
  const { theme } = useClearSpend();
  const { colors, fs } = theme;

  return (
    <View style={{ marginBottom: 14 }}>
      {!!label && (
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
          <Text style={{ fontSize: fs(13), fontWeight: '600', color: colors.textPrimary }}>
            {label}
          </Text>
          {required ? (
            <Text style={{ color: colors.danger, fontWeight: '700', marginLeft: 3 }}>*</Text>
          ) : null}
        </View>
      )}
      <View
        style={[
          styles.inputBox,
          {
            backgroundColor: error ? colors.dangerSoft : colors.bgSurface,
            borderColor: error ? colors.danger : colors.borderStrong,
          },
        ]}
      >
        {!!prefix && (
          <Text
            style={{
              fontSize: fs(13),
              fontWeight: '700',
              color: colors.textMuted,
              marginRight: 8,
            }}
          >
            {prefix}
          </Text>
        )}
        <TextInput
          ref={inputRef}
          accessibilityLabel={label || placeholder}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          keyboardType={keyboardType}
          secureTextEntry={secureTextEntry}
          multiline={multiline}
          style={[
            styles.inputText,
            { fontSize: fs(14), color: colors.textPrimary },
            multiline && { minHeight: 68, textAlignVertical: 'top', paddingTop: 10 },
            inputStyle,
          ]}
        />
        {rightElement || null}
      </View>
      {!!error ? (
        <Text style={{ fontSize: fs(12), color: colors.danger, fontWeight: '600', marginTop: 4 }}>
          {error}
        </Text>
      ) : !!hint ? (
        <Text style={{ fontSize: fs(12), color: colors.textMuted, marginTop: 4 }}>{hint}</Text>
      ) : null}
    </View>
  );
}

export function CategoryIcon({ icon = 'tag', color = '#0F5132', size = 38 }) {
  const { theme } = useClearSpend();
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: 12,
        backgroundColor: theme.colors.bgCanvas,
        borderWidth: 1,
        borderColor: theme.colors.border,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Feather name={icon} size={Math.round(size * 0.46)} color={color} />
    </View>
  );
}

export function BottomTabBar() {
  const { currentRoute, navigate, theme, getBudgetWarnings } = useClearSpend();
  const { colors, fs } = theme;
  const warningsCount = getBudgetWarnings().length;

  const tabs = [
    { key: 'Dashboard', label: 'Home', icon: 'home' },
    { key: 'Transactions', label: 'Ledger', icon: 'list' },
    { key: 'AddTransaction', label: 'Add', icon: 'plus', center: true },
    { key: 'Budget', label: 'Budget', icon: 'sliders', badge: warningsCount },
    { key: 'More', label: 'More', icon: 'grid' },
  ];

  const activeName = currentRoute.name;
  const moreGroup = ['More', 'Analytics', 'Goals', 'Bills', 'Wallets', 'Settings'];

  return (
    <View
      style={[
        styles.tabBar,
        {
          backgroundColor: colors.bgSurface,
          borderTopColor: colors.border,
        },
      ]}
    >
      {tabs.map((tab) => {
        const isActive =
          tab.key === activeName || (tab.key === 'More' && moreGroup.includes(activeName));

        if (tab.center) {
          return (
            <TouchableOpacity
              key={tab.key}
              onPress={() => navigate(tab.key)}
              activeOpacity={0.85}
              accessibilityRole="tab"
              accessibilityLabel="Add Transaction"
              style={styles.centerTabSlot}
            >
              <View
                style={[
                  styles.centerFab,
                  {
                    backgroundColor: colors.primary,
                    borderWidth: 2,
                    borderColor: colors.spark || '#9FE870',
                  },
                ]}
              >
                <Feather name="plus" size={22} color={colors.textOnPrimary} />
              </View>
              <Text style={{ fontSize: fs(10), fontWeight: '700', color: colors.primary, marginTop: 2 }}>
                Add
              </Text>
            </TouchableOpacity>
          );
        }

        return (
          <TouchableOpacity
            key={tab.key}
            onPress={() => navigate(tab.key)}
            activeOpacity={0.75}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={tab.label}
            style={styles.tabItem}
          >
            <View
              style={[
                styles.tabIconPill,
                isActive && { backgroundColor: colors.primarySoft },
              ]}
            >
              <Feather
                name={tab.icon}
                size={19}
                color={isActive ? colors.primary : colors.textMuted}
              />
              {tab.badge > 0 && (
                <View style={[styles.tabBadge, { backgroundColor: colors.accent }]}>
                  <Text style={{ color: '#FFFFFF', fontSize: 9, fontWeight: '700' }}>
                    {tab.badge}
                  </Text>
                </View>
              )}
            </View>
            <Text
              style={{
                fontSize: fs(10.5),
                fontWeight: isActive ? '700' : '500',
                color: isActive ? colors.primary : colors.textMuted,
                marginTop: 2,
              }}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export function UndoSnackbar() {
  const { snackbar, dismissSnackbar, theme, currentRoute } = useClearSpend();
  if (!snackbar) return null;

  const isAuthScreen = ['Welcome', 'Login', 'SignUp'].includes(currentRoute.name);
  const { colors, fs } = theme;

  return (
    <View
      style={[
        styles.snackbar,
        {
          bottom: isAuthScreen ? 20 : 82,
          backgroundColor: colors.snackbarBg,
        },
      ]}
      accessibilityLiveRegion="polite"
    >
      <Text
        style={{
          color: colors.snackbarText,
          fontSize: fs(13),
          fontWeight: '500',
          flex: 1,
          marginRight: 10,
        }}
      >
        {snackbar.message}
      </Text>
      {snackbar.actionLabel && snackbar.onAction ? (
        <TouchableOpacity
          onPress={() => {
            snackbar.onAction();
            dismissSnackbar();
          }}
          accessibilityRole="button"
          style={styles.snackActionBtn}
        >
          <Text style={{ color: colors.snackbarAction, fontWeight: '800', fontSize: fs(12) }}>
            {snackbar.actionLabel.toUpperCase()}
          </Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

export function ScreenScroll({ children, contentContainerStyle, scrollRef }) {
  const { theme } = useClearSpend();
  return (
    <ScrollView
      ref={scrollRef}
      style={{ flex: 1, backgroundColor: theme.colors.bgCanvas }}
      contentContainerStyle={[{ padding: 16, paddingBottom: 30 }, contentContainerStyle]}
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fullFlex: { flex: 1 },
  webBackdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  phoneFrame: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 32,
    borderWidth: 1.5,
    overflow: 'hidden',
    shadowColor: '#0F5132',
    shadowOpacity: 0.12,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 12 },
    elevation: 8,
  },
  mockStatusBar: {
    height: 30,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
  },
  mockTime: {
    fontSize: 12,
    fontWeight: '700',
  },
  mockPill: {
    width: 68,
    height: 5,
    borderRadius: 99,
    backgroundColor: '#D6D1C6',
  },
  headerRow: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  iconTouch: {
    width: 44,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 14,
    shadowColor: '#0F5132',
    shadowOpacity: 0.04,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  badge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  btn: {
    minHeight: 46,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  inputBox: {
    minHeight: 46,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputText: {
    flex: 1,
    minHeight: 44,
    outlineStyle: 'none',
  },
  tabBar: {
    height: 68,
    borderTopWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 6,
    paddingBottom: 4,
  },
  tabItem: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIconPill: {
    position: 'relative',
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerTabSlot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -14,
  },
  centerFab: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0F5132',
    shadowOpacity: 0.25,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  tabBadge: {
    position: 'absolute',
    top: -2,
    right: 2,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  snackbar: {
    position: 'absolute',
    left: 14,
    right: 14,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
    zIndex: 99,
  },
  snackActionBtn: {
    minHeight: 34,
    paddingHorizontal: 10,
    justifyContent: 'center',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
  },
});
