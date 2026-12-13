// ClearSpend Mobile — Warm Ledger Editorial Theme System
// Zero purple/blue AI gradients: Warm Stone, Deep Forest Green, Terracotta, Ink Charcoal

export const LIGHT_COLORS = {
  bgCanvas: '#F6F5F0',
  bgSurface: '#FFFFFF',
  bgSidebar: '#F1EFE8',
  bgSubtle: '#EAE6DC',
  border: '#E2DDD2',
  borderStrong: '#CCC5B7',

  primary: '#14532D',
  primaryHover: '#0E3D20',
  primarySoft: '#E8F3EC',
  primaryBorder: '#B5D9C3',

  accent: '#C2591A',
  accentSoft: '#FDF0E7',
  accentBorder: '#F2C9AD',

  danger: '#B91C1C',
  dangerSoft: '#FDECEC',
  dangerBorder: '#F5BDBD',

  textPrimary: '#1A1D1A',
  textSecondary: '#524E49',
  textMuted: '#767068',
  textOnPrimary: '#FFFFFF',
  snackbarBg: '#1A1D1A',
  snackbarText: '#F6F5F0',
  snackbarAction: '#A7F3D0',
};

export const DARK_COLORS = {
  bgCanvas: '#161816',
  bgSurface: '#1F221F',
  bgSidebar: '#1A1D1A',
  bgSubtle: '#2A2E2A',
  border: '#303530',
  borderStrong: '#434A43',

  primary: '#34A867',
  primaryHover: '#2A9157',
  primarySoft: '#1B3325',
  primaryBorder: '#2B593E',

  accent: '#E68045',
  accentSoft: '#362216',
  accentBorder: '#633B22',

  danger: '#EF5350',
  dangerSoft: '#3A1D1D',
  dangerBorder: '#6B2E2E',

  textPrimary: '#F3F2EC',
  textSecondary: '#B9B5AC',
  textMuted: '#8E8A81',
  textOnPrimary: '#0E1F14',
  snackbarBg: '#F3F2EC',
  snackbarText: '#161816',
  snackbarAction: '#14532D',
};

export const HIGH_CONTRAST_COLORS = {
  ...LIGHT_COLORS,
  bgCanvas: '#FFFFFF',
  bgSurface: '#FFFFFF',
  bgSidebar: '#F4F4F4',
  bgSubtle: '#EAEAEA',
  border: '#1A1D1A',
  borderStrong: '#000000',
  primary: '#0B3D1F',
  textPrimary: '#000000',
  textSecondary: '#1A1A1A',
  textMuted: '#333333',
};

export function getTheme(userPrefs = {}) {
  let colors = LIGHT_COLORS;
  if (userPrefs.highContrast) {
    colors = HIGH_CONTRAST_COLORS;
  } else if (userPrefs.theme === 'dark') {
    colors = DARK_COLORS;
  }

  const scale = userPrefs.fontSize === 'large' ? 1.13 : 1;

  return {
    colors,
    scale,
    fs: (size) => Math.round(size * scale),
    radius: {
      xs: 6,
      sm: 10,
      md: 14,
      lg: 18,
      pill: 999,
    },
    spacing: {
      xs: 6,
      sm: 10,
      md: 16,
      lg: 22,
    },
  };
}
