// src/theme/tokens.ts
// Centralized design tokens for Light & Dark modes

export const palette = {
  // Brand / cosmic palette
  cosmicBlue: '#0B1A3E',
  nebulaViolet: '#5B2D8E',
  stardustGold: '#F5A623',
  cometTeal: '#00C9A7',
  moonGray: '#8E9AB1',

  // Neutrals
  white: '#FFFFFF',
  black: '#000000',
  gray50: '#F9FAFB',
  gray100: '#F3F4F6',
  gray200: '#E5E7EB',
  gray300: '#D1D5DB',
  gray400: '#9CA3AF',
  gray500: '#6B7280',
  gray600: '#4B5563',
  gray700: '#374151',
  gray800: '#1F2937',
  gray900: '#111827',

  // Semantic
  error: '#EF4444',
  errorLight: '#FEE2E2',
  success: '#10B981',
  successLight: '#D1FAE5',
  warning: '#F59E0B',
  warningLight: '#FEF3C7',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 48,
  '5xl': 64,
} as const;

export const radii = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const typography = {
  fontSizes: {
    xs: 11,
    sm: 13,
    base: 15,
    md: 17,
    lg: 20,
    xl: 24,
    '2xl': 28,
    '3xl': 34,
  },
  fontWeights: {
    regular: '400' as const,
    medium: '500' as const,
    semiBold: '600' as const,
    bold: '700' as const,
    extraBold: '800' as const,
  },
  lineHeights: {
    tight: 1.25,
    snug: 1.375,
    normal: 1.5,
    relaxed: 1.625,
  },
} as const;

// Min touch target size (WCAG 2.5.5 / Apple HIG)
export const MIN_TOUCH_TARGET = 48;

export interface ColorTokens {
  // Backgrounds
  background: string;
  backgroundElevated: string;
  backgroundSunken: string;
  card: string;
  cardBorder: string;

  // Text
  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  textInverse: string;
  textDisabled: string;

  // Brand
  primary: string;
  primaryLight: string;
  primaryDark: string;
  accent: string;

  // Interactive
  buttonPrimary: string;
  buttonPrimaryText: string;
  buttonSecondary: string;
  buttonSecondaryText: string;
  buttonDisabled: string;

  // Semantic
  error: string;
  errorBackground: string;
  success: string;
  successBackground: string;
  warning: string;
  warningBackground: string;

  // Misc
  divider: string;
  inputBackground: string;
  inputBorder: string;
  inputBorderFocused: string;
  tabBarBackground: string;
  tabBarActive: string;
  tabBarInactive: string;
  badgeBackground: string;
  badgeText: string;
  iconDefault: string;
  iconActive: string;
  shadow: string;
}

export const lightColors: ColorTokens = {
  background: palette.gray50,
  backgroundElevated: palette.white,
  backgroundSunken: palette.gray100,
  card: palette.white,
  cardBorder: palette.gray200,

  textPrimary: palette.gray900,
  textSecondary: palette.gray600,
  textTertiary: palette.gray400,
  textInverse: palette.white,
  textDisabled: palette.gray400,

  primary: palette.nebulaViolet,
  primaryLight: '#EDE9F6',
  primaryDark: '#3D1B6B',
  accent: palette.cometTeal,

  buttonPrimary: palette.nebulaViolet,
  buttonPrimaryText: palette.white,
  buttonSecondary: palette.gray100,
  buttonSecondaryText: palette.gray700,
  buttonDisabled: palette.gray200,

  error: palette.error,
  errorBackground: palette.errorLight,
  success: palette.success,
  successBackground: palette.successLight,
  warning: palette.warning,
  warningBackground: palette.warningLight,

  divider: palette.gray200,
  inputBackground: palette.white,
  inputBorder: palette.gray300,
  inputBorderFocused: palette.nebulaViolet,
  tabBarBackground: palette.white,
  tabBarActive: palette.nebulaViolet,
  tabBarInactive: palette.gray400,
  badgeBackground: palette.stardustGold,
  badgeText: palette.white,
  iconDefault: palette.gray500,
  iconActive: palette.nebulaViolet,
  shadow: 'rgba(0,0,0,0.08)',
};

export const darkColors: ColorTokens = {
  background: '#0A0F1E',
  backgroundElevated: '#111827',
  backgroundSunken: '#060B15',
  card: '#1A2235',
  cardBorder: '#2D3748',

  textPrimary: '#F1F5F9',
  textSecondary: '#94A3B8',
  textTertiary: '#64748B',
  textInverse: '#0A0F1E',
  textDisabled: '#64748B',

  primary: '#8B5CF6',
  primaryLight: '#1E1B4B',
  primaryDark: '#6D28D9',
  accent: '#14B8A6',

  buttonPrimary: '#8B5CF6',
  buttonPrimaryText: palette.white,
  buttonSecondary: '#1F2937',
  buttonSecondaryText: '#E2E8F0',
  buttonDisabled: '#1F2937',

  error: '#F87171',
  errorBackground: '#1F0D0D',
  success: '#34D399',
  successBackground: '#0D2015',
  warning: '#FBBF24',
  warningBackground: '#1F1500',

  divider: '#2D3748',
  inputBackground: '#1A2235',
  inputBorder: '#374151',
  inputBorderFocused: '#8B5CF6',
  tabBarBackground: '#111827',
  tabBarActive: '#8B5CF6',
  tabBarInactive: '#4B5563',
  badgeBackground: '#F5A623',
  badgeText: '#0A0F1E',
  iconDefault: '#6B7280',
  iconActive: '#8B5CF6',
  shadow: 'rgba(0,0,0,0.4)',
};
