/**
 * Configuración global — Los Queens Agro S.A.C.
 *
 * Constantes de la aplicación: nombre de la empresa,
 * espaciados, radios de borde y shadows reutilizables.
 */

import { Platform } from 'react-native';

const PHYSICAL_DEVICE_API_URL = 'http://34.192.46.144:30001';

const platformApiUrl = Platform.select({
  // Expo Web uses the Metro proxy configured in metro.config.js.
  web: 'http://34.192.46.144:30001',
  android: 'http://34.192.46.144:30001',
  ios: PHYSICAL_DEVICE_API_URL,
  default: PHYSICAL_DEVICE_API_URL,
});

const configuredApiUrl = process.env.EXPO_PUBLIC_API_URL?.trim();

export const API_BASE_URL =
  configuredApiUrl || (Platform.OS === 'web' ? '' : platformApiUrl || PHYSICAL_DEVICE_API_URL);

// ── Datos de la empresa ─────────────────────────────────────
export const APP_NAME = 'Los Queens Agro';
export const APP_SUFFIX = 'S.A.C.';
export const APP_SLOGAN = 'Soluciones confiables para el campo';
export const APP_TAGLINE = 'Cuidamos el crecimiento de tus cultivos';

// ── Espaciado ───────────────────────────────────────────────
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
  '5xl': 48,
} as const;

// ── Radios de borde ─────────────────────────────────────────
export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  full: 999,
} as const;

// ── Sombras ─────────────────────────────────────────────────
export const Shadows = {
  sm: Platform.select({
    ios: {
      shadowColor: '#0F3D2E',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.06,
      shadowRadius: 3,
    },
    android: { elevation: 2 },
    default: {
      boxShadow: '0px 1px 3px rgba(15, 61, 46, 0.06)',
    },
  }),
  md: Platform.select({
    ios: {
      shadowColor: '#0F3D2E',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.08,
      shadowRadius: 12,
    },
    android: { elevation: 4 },
    default: {
      boxShadow: '0px 4px 12px rgba(15, 61, 46, 0.08)',
    },
  }),
  lg: Platform.select({
    ios: {
      shadowColor: '#0F3D2E',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.12,
      shadowRadius: 24,
    },
    android: { elevation: 8 },
    default: {
      boxShadow: '0px 8px 24px rgba(15, 61, 46, 0.12)',
    },
  }),
} as const;
