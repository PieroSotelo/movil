import { Colors } from './colors';
import { BorderRadius, Shadows, Spacing } from './config';

export const Theme = {
  colors: {
    ...Colors,
    background: Colors.background,
    surface: Colors.surface,
    primary: Colors.primary,
    primaryDark: Colors.primaryDark,
    primarySoft: Colors.primaryTint,
    gold: Colors.gold,
    text: Colors.text,
    muted: Colors.muted,
    border: Colors.border,
    danger: Colors.danger,
    dangerSoft: Colors.dangerSoft,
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
export { Colors } from './colors';
export { API_BASE_URL, API_TIMEOUT_MS, APP_NAME, BorderRadius, Shadows, Spacing } from './config';
