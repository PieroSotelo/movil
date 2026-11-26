import { colors } from './colors';
import { BorderRadius, Shadows, Spacing } from './config';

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
  shadow: Shadows.md,
  shadows: Shadows,
} as const;

export type ThemeType = typeof Theme;
export { colors } from './colors';
export { API_BASE_URL, API_TIMEOUT_MS, APP_NAME, BorderRadius, Shadows, Spacing } from './config';
