/**
 * Single design system for the app (criterion 10: consistent UI).
 * Every screen pulls colors, spacing, and type from here so nothing drifts.
 *
 * Direction: calm, focused "deep dusk" palette — a dark slate base with a
 * soft periwinkle accent. Chosen to feel quieter than a typical bright-white
 * to-do app, because the product's job is to reduce noise, not add to it.
 */

const palette = {
  slate900: '#0E1116',
  slate800: '#161B22',
  slate700: '#1F2630',
  slate600: '#2C3543',
  slate400: '#6B7787',
  slate200: '#AEB7C4',
  white: '#F4F6FA',

  periwinkle: '#5B8DEF',
  periwinkleDark: '#3F6FD1',

  mint: '#3DD9A8',
  amber: '#F2B84B',
  rose: '#F26D6D',
};

export const colors = {
  background: palette.slate900,
  surface: palette.slate800,
  surfaceAlt: palette.slate700,
  border: palette.slate600,

  textPrimary: palette.white,
  textSecondary: palette.slate200,
  textMuted: palette.slate400,

  accent: palette.periwinkle,
  accentDark: palette.periwinkleDark,

  success: palette.mint,
  warning: palette.amber,
  danger: palette.rose,

  // Priority colors map to warning/accent/danger for instant recognition.
  priorityLow: palette.slate400,
  priorityMedium: palette.amber,
  priorityHigh: palette.rose,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radius = {
  sm: 8,
  md: 14,
  lg: 22,
  pill: 999,
} as const;

export const typography = {
  display: { fontSize: 30, fontWeight: '700' as const, letterSpacing: -0.5 },
  title: { fontSize: 22, fontWeight: '700' as const },
  heading: { fontSize: 18, fontWeight: '600' as const },
  body: { fontSize: 16, fontWeight: '400' as const },
  label: { fontSize: 14, fontWeight: '600' as const },
  caption: { fontSize: 12, fontWeight: '500' as const },
} as const;

export const theme = { colors, spacing, radius, typography };
export type Theme = typeof theme;
