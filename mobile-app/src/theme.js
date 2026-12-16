// ClearSpend Mobile — Fresh Botanical Fintech Theme System
// Crisp Alabaster, Deep Pine Green, Lime-Mint Spark, Golden Honey, Ink Slate
// Zero pinkish/peach tones, zero purple/blue AI gradients

export const LIGHT_COLORS = {
  bgCanvas: '#F7F9F7',
  bgSurface: '#FFFFFF',
  bgSidebar: '#EFF3EF',
  bgSubtle: '#E6ECE6',
  border: '#DCE3DC',
  borderStrong: '#C2CCC2',

  primary: '#0F5132',
  primaryHover: '#0B3E26',
  primarySoft: '#E6F4EC',
  primaryBorder: '#AED7BE',
  spark: '#9FE870',

  accent: '#A16207',
  accentSoft: '#FEF9E7',
  accentBorder: '#EDD585',

  danger: '#A62626',
  dangerSoft: '#F9F1F1',
  dangerBorder: '#E0BFBF',

  textPrimary: '#141C17',
  textSecondary: '#425048',
  textMuted: '#64746B',
  textOnPrimary: '#FFFFFF',
  snackbarBg: '#141C17',
  snackbarText: '#F7F9F7',
  snackbarAction: '#9FE870',
};

export const DARK_COLORS = {
  bgCanvas: '#121714',
  bgSurface: '#1A211D',
  bgSidebar: '#151B18',
  bgSubtle: '#242E28',
  border: '#2B3730',
  borderStrong: '#3C4D43',

  primary: '#34B371',
  primaryHover: '#289A5F',
  primarySoft: '#173324',
  primaryBorder: '#25583D',
  spark: '#9FE870',

  accent: '#EAB308',
  accentSoft: '#312913',
  accentBorder: '#5E4E1C',

  danger: '#E06666',
  dangerSoft: '#2E1D1D',
  dangerBorder: '#593333',

  textPrimary: '#F1F5F2',
  textSecondary: '#B2BEB7',
  textMuted: '#84948B',
  textOnPrimary: '#0A1D12',
  snackbarBg: '#F1F5F2',
  snackbarText: '#121714',
  snackbarAction: '#0F5132',
};

export const HIGH_CONTRAST_COLORS = {
  ...LIGHT_COLORS,
  bgCanvas: '#FFFFFF',
  bgSurface: '#FFFFFF',
  bgSidebar: '#F4F6F4',
  bgSubtle: '#E8ECE8',
  border: '#141C17',
  borderStrong: '#000000',
  primary: '#083A22',
  textPrimary: '#000000',
  textSecondary: '#141C17',
  textMuted: '#2C3530',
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
      md: 16,
      lg: 20,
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
