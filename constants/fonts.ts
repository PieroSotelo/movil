/**
 * Tipografía — Los Queens Agro S.A.C.
 *
 * Sistema tipográfico con pesos y tamaños predefinidos
 * para mantener consistencia visual en toda la app.
 */

export const FontSizes = {
  xs: 10,
  sm: 12,
  md: 14,
  lg: 16,
  xl: 18,
  '2xl': 22,
  '3xl': 26,
  '4xl': 32,
  '5xl': 40,
} as const;

export const FontWeights = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  extrabold: '800' as const,
};

export const LetterSpacing = {
  tight: -0.5,
  normal: 0,
  wide: 0.8,
  wider: 1.2,
  widest: 1.8,
} as const;

export const LineHeights = {
  tight: 1.2,
  normal: 1.5,
  relaxed: 1.7,
} as const;
