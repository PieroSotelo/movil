/**
 * Configuración global — Los Queens Agro S.A.C.
 *
 * Constantes de la aplicación: nombre de la empresa,
 * espaciados, radios de borde y shadows reutilizables.
 */

import Constants from 'expo-constants';
import { Platform } from 'react-native';

const getHostUrl = (): string => {
  if (Platform.OS === 'web') return '';

  // 1. hostUri de expoConfig (ej. '192.168.1.6:8082' en Expo Go)
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const host = hostUri.split(':')[0];
    return `http://23.21.64.89:30001`;
  }

  // 2. debuggerHost de Expo Go (Expo SDK 50+)
  const debuggerHost =
    (Constants as any).expoGoConfig?.debuggerHost ||
    (Constants as any).manifest2?.extra?.expoGo?.debuggerHost ||
    (Constants as any).manifest?.debuggerHost;
  if (debuggerHost) {
    const host = String(debuggerHost).split(':')[0];
    return `http://23.21.64.89:30001`;
  }

  // 3. Fallback a la IP de la máquina de desarrollo
  return 'http://23.21.64.89:30001';
};

const configuredApiUrl = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, '');
export const API_BASE_URL = configuredApiUrl || getHostUrl();

// ── Tiempo de espera máximo (Timeout) ────────────────────────────────
export const API_TIMEOUT_MS = 10000;

// ── Datos de la empresa ──────────────────────────────────────────────
export const APP_NAME = 'Los Queens Agro';
export const APP_SUFFIX = 'S.A.C.';
export const APP_SLOGAN = 'Soluciones confiables para el campo';
export const APP_TAGLINE = 'Cuidamos el crecimiento de tus cultivos';

// ── Espaciado ────────────────────────────────────────────────────────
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

// ── Radios de borde ──────────────────────────────────────────────────
export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  full: 999,
} as const;

// ── Sombras ──────────────────────────────────────────────────────────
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
