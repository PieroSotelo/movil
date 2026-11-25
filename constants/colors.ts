/**
 * Paleta de colores — Los Queens Agro S.A.C.
 *
 * Verde institucional como color primario, dorado como acento,
 * y tonos neutros cálidos para fondos y texto.
 */

export const Colors = {
  // ── Primarios ─────────────────────────────────────────────
  primary: '#0F3D2E',        // Verde bosque oscuro  – header, fondos principales
  primaryDark: '#0A2A1F',    // Verde muy oscuro
  primaryLight: '#1A5C45',   // Verde medio          – hero card, tarjetas destacadas
  primarySoft: '#2A7A5E',    // Verde intermedio      – estados hover, acentos
  primaryMuted: '#3D9472',   // Verde suave           – badges, bordes

  // ── Acento ────────────────────────────────────────────────
  accent: '#C8922A',         // Dorado rico           – botones CTA, highlights
  accentLight: '#E5B84C',    // Dorado claro          – iconos, badges
  accentSoft: '#F3D27A',     // Dorado pálido         – fondos de acento suave
  accentWarm: '#D4A03A',     // Dorado cálido         – líneas decorativas
  gold: '#C8922A',           // Alias para acento dorado

  // ── Fondos ────────────────────────────────────────────────
  background: '#F5F3ED',     // Beige cálido          – fondo general
  surface: '#FFFFFF',        // Blanco puro           – tarjetas, inputs
  surfaceMuted: '#F0EDE5',   // Beige más oscuro      – fondos secundarios
  elevated: '#FAFAF7',       // Blanco cálido         – tarjetas elevadas

  // ── Texto ─────────────────────────────────────────────────
  text: '#1A2E24',           // Alias texto principal
  textPrimary: '#1A2E24',    // Casi negro verdoso    – títulos
  textSecondary: '#4A5D52',  // Gris verdoso          – subtítulos
  textMuted: '#7B8F82',      // Gris medio            – descripciones
  muted: '#7B8F82',          // Alias texto atenuado
  textLight: '#A3B2A8',      // Gris claro            – hints, placeholders
  textOnDark: '#FFFFFF',     // Blanco                – texto sobre fondos oscuros
  textOnDarkMuted: '#C4D8C9', // Verde muy claro      – texto secundario sobre oscuro

  // ── Semánticos ────────────────────────────────────────────
  success: '#2E8B57',        // Verde éxito
  successSoft: '#E8F5EC',
  successBorder: '#A8D5B5',
  successText: '#1C6635',
  successMuted: '#2D6A4F',
  warning: '#D4A03A',        // Dorado advertencia
  error: '#C0392B',          // Rojo error
  danger: '#C0392B',         // Alias error / peligro
  dangerSoft: '#FCECEC',     // Fondo suave error
  info: '#2980B9',           // Azul información

  // ── Bordes y divisores ────────────────────────────────────
  border: '#E2DED4',         // Borde sutil
  borderLight: '#EBE8E0',    // Borde muy sutil
  divider: '#D9D4C8',        // Línea divisora

  // ── Overlay ───────────────────────────────────────────────
  overlay: 'rgba(15, 61, 46, 0.55)',
  shadowColor: '#0F3D2E',
} as const;

export type ColorKey = keyof typeof Colors;
