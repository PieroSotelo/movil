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
  primaryTint: '#E6EFEA',    // Verde suave de fondo  – badges, círculos icono
  primaryMuted: '#3D9472',   // Verde suave           – badges, bordes

  // ── Acento ────────────────────────────────────────────────
  accent: '#C8922A',         // Dorado rico           – botones CTA, highlights
  accentLight: '#E5B84C',    // Dorado claro          – iconos, badges
  accentSoft: '#F3D27A',     // Dorado pálido         – fondos de acento suave
  accentWarm: '#D4A03A',     // Dorado cálido         – líneas decorativas
  gold: '#C8922A',           // Alias para acento dorado
  brandGold: '#C9A227',      // Dorado corporativo sidebar / reportes
  brandGoldTint: 'rgba(201, 162, 39, 0.15)',
  brandMint: '#DFF2E2',

  // ── Fondos ────────────────────────────────────────────────
  background: '#F5F3ED',     // Beige cálido          – fondo general
  surface: '#FFFFFF',        // Blanco puro           – tarjetas, inputs
  surfaceMuted: '#F0EDE5',   // Beige más oscuro      – fondos secundarios
  surfaceSubtle: '#FAF9F6',  // Beige claro           – campos y cabeceras secundarias
  surfaceInput: '#FAFCFA',   // Blanco verdoso        – inputs y filas alternas
  surfaceShell: '#F6F8F6',   // Fondo escritorio
  surfaceSlate: '#F8FAFC',
  surfaceSlateMuted: '#F1F5F9',
  surfaceSlateSoft: '#F1F5F2',
  surfaceDisabled: '#F2F4F3',
  surfaceSuccessLight: '#F3FAF4',
  surfaceGreenTint: '#E6F0E9',
  surfaceIconMuted: '#EDF2EE',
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
  textHeading: '#0F172A',
  textBody: '#1E293B',
  textSlateDark: '#334155',
  textSlate: '#475569',
  textSlateMuted: '#64748B',
  textSlateLight: '#94A3B8',
  textGreenDark: '#334D43',
  textGreenMuted: '#A0B3AC',
  textPlaceholder: '#9AA7A0',
  textCloseMuted: '#98A49E',
  textLabelDark: '#344453',
  textCancelDark: '#41504A',

  // ── Hero Banner ───────────────────────────────────────────
  heroGradientStart: '#2E9E4F',
  heroGradientEnd: '#176C3A',
  heroKicker: '#D9F4DD',
  heroOverlay: 'rgba(255,255,255,0.22)',
  heroHill: 'rgba(255,255,255,0.08)',

  // ── Semánticos ────────────────────────────────────────────
  success: '#2E8B57',        // Verde éxito
  successBright: '#16A34A',
  successSoft: '#E8F5EC',
  successBorder: '#A8D5B5',
  successText: '#1C6635',
  successMuted: '#2D6A4F',
  successToastBg: '#EAF8F1',
  successToastBorder: '#2E7D5B',
  successBadgeBg: '#DCFCE7',
  successBadgeText: '#166534',
  whatsappText: '#15803D',

  warning: '#D4A03A',        // Dorado advertencia
  warningAccent: '#D97706',
  warningSoft: '#FFFBEB',
  warningBorder: '#FDE68A',
  warningText: '#92400E',
  warningTextMuted: '#B45309',
  warningTextDark: '#78350F',
  warningBadgeBg: '#FEF3C7',

  error: '#C0392B',          // Rojo error
  danger: '#C0392B',         // Alias error / peligro
  dangerBright: '#DC2626',
  dangerSoft: '#FCECEC',     // Fondo suave error
  dangerInputBg: '#FFF5F5',
  dangerSoftBg: '#FDF2F2',
  dangerInputBorder: '#FF4D4F',
  dangerTextBright: '#FF3030',
  dangerToastBorder: '#D32F2F',
  dangerToastText: '#7A1C1C',
  dangerBadgeBg: '#FEE2E2',
  dangerBadgeText: '#991B1B',
  errorSurface: '#FFF8F6',
  errorBorder: '#F0C8C2',

  info: '#2980B9',           // Azul información
  infoBright: '#2563EB',
  infoToastBg: '#EEF6FF',
  infoToastText: '#1E3A8A',
  infoBadgeBg: '#DBEAFE',
  infoBadgeText: '#1E40AF',
  roleAdmBg: '#E0E7FF',
  roleAdmText: '#3730A3',
  tealAccent: '#0D9488',
  purpleAccent: '#8B5CF6',
  pinkAccent: '#EC4899',

  // ── Bordes y divisores ────────────────────────────────────
  border: '#E2DED4',         // Borde sutil
  borderLight: '#EBE8E0',    // Borde muy sutil
  divider: '#D9D4C8',        // Línea divisora
  borderInput: '#DFE5E2',
  borderField: '#DCE4DF',
  borderSlate: '#E2E8F0',
  borderSlateStrong: '#CBD5E1',
  borderSlateLight: '#EEF2F6',
  borderGreen: '#E5EBE6',
  borderGreenSoft: '#D0DDD2',
  borderGreenLight: '#F0F4F1',
  borderGreenRow: '#EEF2EF',
  borderWarm: '#EBEAE5',
  borderWarmLight: '#F0EFEA',
  borderDashed: '#C7D4CD',
  borderSuccessLight: '#CDE8D2',
  borderSuccessTint: '#C7E4D0',

  // ── Overlay ───────────────────────────────────────────────
  overlay: 'rgba(15, 61, 46, 0.55)',
  modalOverlay: 'rgba(15, 61, 46, 0.45)',
  modalOverlayDark: 'rgba(15, 28, 20, 0.55)',
  modalBackdrop: 'rgba(12, 27, 18, 0.42)',
  shadowColor: '#0F3D2E',
  black: '#000000',
} as const;

export type ColorKey = keyof typeof Colors;
