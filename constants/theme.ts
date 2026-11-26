import { colors } from './colors';
import { BorderRadius, Shadows, Spacing } from './config';

const typography = {
  fontSizes: {
    xs: 10,
    sm: 12,
    md: 14,
    lg: 16,
    xl: 18,
    '2xl': 22,
    '3xl': 26,
    '4xl': 32,
    '5xl': 40,
  },
  fontWeights: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    extrabold: '800',
  },
  letterSpacing: {
    tight: -0.5,
    normal: 0,
    wide: 0.8,
    wider: 1.2,
    widest: 1.8,
  },
  lineHeights: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.7,
  },
} as const;

export const Theme = {
  colors: {
    ...colors,
    background: colors.background,
    surface: colors.surface,
    primary: colors.primary,
    primaryDark: colors.primaryDark,
    primarySoft: colors.primaryTint,
    gold: colors.gold,
    text: colors.text,
    muted: colors.muted,
    border: colors.border,
    danger: colors.danger,
    dangerSoft: colors.dangerSoft,
  },
  radius: {
    sm: BorderRadius.sm,
    md: BorderRadius.md,
    lg: BorderRadius.lg,
    xl: BorderRadius.xl,
    full: BorderRadius.full,
  },
  spacing: Spacing,
  typography,
  shadow: Shadows.md,
  shadows: Shadows,
} as const;

export type ThemeType = typeof Theme;
export { colors } from './colors';
export { API_BASE_URL, API_TIMEOUT_MS, APP_NAME, BorderRadius, Shadows, Spacing } from './config';
