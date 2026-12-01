/**
 * Configuración global — Los Queens Agro S.A.C.
 *
 * Constantes de la aplicación: nombre de la empresa,
 * espaciados, radios de borde y shadows reutilizables.
 */

import { Platform } from 'react-native';

const getHostUrl = (): string => {
  // En web usamos el proxy local para evitar bloqueos CORS del navegador
  if (Platform.OS === 'web') {
    return 'http://localhost:3001';
  }
  // En móvil (iOS / Android) conectamos directo al backend remoto
  return 'http://44.220.98.52:30001';
};

const configuredApiUrl = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, '');
export const API_BASE_URL = configuredApiUrl || getHostUrl();

// ── Tiempo de espera máximo (Timeout) ────────────────────────────────
export const API_TIMEOUT_MS = 10000;

// ── Datos de la empresa e identidad ──────────────────────────────────
export const APP_NAME = 'Los Queens Agro';
export const APP_SUFFIX = 'S.A.C.';
export const APP_RUC = '20608945123';
export const APP_SLOGAN = 'Soluciones confiables para el campo';
export const APP_TAGLINE = 'Cuidamos el crecimiento de tus cultivos';
export const APP_SCHEME = 'vg-ms-los-queens-agro-mobile';
export const LOW_STOCK_THRESHOLD = 5;
export const PASSWORD_MIN_LENGTH = 6;
export const PASSWORD_MAX_LENGTH = 64;

export const APP_ROUTES = {
  home: '/(tabs)',
  products: '/(tabs)/products',
  suppliers: '/(tabs)/suppliers',
  people: '/(tabs)/people',
  reports: '/(tabs)/reports',
  login: '/login',
} as const;

export const PERU_DEPARTMENTS_BY_UBIGEO_PREFIX: Record<string, string> = {
  '01': 'Amazonas',
  '02': 'Áncash',
  '03': 'Apurímac',
  '04': 'Arequipa',
  '05': 'Ayacucho',
  '06': 'Cajamarca',
  '07': 'Callao',
  '08': 'Cusco',
  '09': 'Huancavelica',
  '10': 'Huánuco',
  '11': 'Ica',
  '12': 'Junín',
  '13': 'La Libertad',
  '14': 'Lambayeque',
  '15': 'Lima',
  '16': 'Loreto',
  '17': 'Madre de Dios',
  '18': 'Moquegua',
  '19': 'Pasco',
  '20': 'Piura',
  '21': 'Puno',
  '22': 'San Martín',
  '23': 'Tacna',
  '24': 'Tumbes',
  '25': 'Ucayali',
};

// ── Espaciado ────────────────────────────────────────────────────────
export const SPACING = {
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
export const BORDER_RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  full: 999,
} as const;

// ── Sombras ──────────────────────────────────────────────────────────
export const SHADOWS = {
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
