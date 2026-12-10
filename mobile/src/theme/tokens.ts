// TEMPO design tokens. This is the ONLY place for colors, typography, spacing,
// radii, sizes and border widths. Components must never contain raw hex values,
// raw font sizes or raw radii. See docs/design/design-language.md.

// ---------------------------------------------------------------------------
// Colors (dark only, v1)
// ---------------------------------------------------------------------------
export const colors = {
  page: '#06130E',
  surface: '#0D261E',
  elevated: '#0A1D16',
  hairline: '#1F3F34',
  strong: '#2E5B4A',
  white: '#FFFFFF',
  muted: '#A9C7B8',
  subtle: '#7FA894',
  mint: '#BCEFD3',
  onMint: '#06130E',
  mintSoft: '#14392D',
  amber: '#E8C27A',
  danger: '#E58B8B',
  overlay: 'rgba(0, 0, 0, 0.4)',
} as const

export type ColorName = keyof typeof colors

// ---------------------------------------------------------------------------
// Typography (Vazirmatn, weights 400/500/700)
// ---------------------------------------------------------------------------
export type FontWeight = 400 | 500 | 700

export const fontFamily = {
  400: 'Vazirmatn-Regular',
  500: 'Vazirmatn-Medium',
  700: 'Vazirmatn-Bold',
} as const satisfies Record<FontWeight, string>

export type TypographyVariant =
  'h1' | 'hero' | 'title' | 'h2' | 'rowName' | 'body' | 'caption' | 'note' | 'navLabel'

interface TypographyScale {
  fontSize: number
  lineHeight: number
  fontWeight: FontWeight
}

export const typography: Record<TypographyVariant, TypographyScale> = {
  h1: { fontSize: 28, lineHeight: 39.2, fontWeight: 700 }, // H1 / greeting
  hero: { fontSize: 40, lineHeight: 44, fontWeight: 700 }, // Hero number
  title: { fontSize: 22, lineHeight: 33, fontWeight: 700 }, // Profile name
  h2: { fontSize: 18, lineHeight: 27, fontWeight: 700 }, // H2 section title
  rowName: { fontSize: 16, lineHeight: 23.2, fontWeight: 500 }, // Row name
  body: { fontSize: 14, lineHeight: 21, fontWeight: 500 }, // Body small / button
  caption: { fontSize: 13, lineHeight: 18.85, fontWeight: 400 }, // Caption / unit
  note: { fontSize: 12, lineHeight: 19.2, fontWeight: 400 }, // Note
  navLabel: { fontSize: 10, lineHeight: 12, fontWeight: 400 }, // Bottom-nav label
} as const

// ---------------------------------------------------------------------------
// Shape and spacing
// ---------------------------------------------------------------------------
export const spacing = {
  screenPadding: 20,
  sectionGap: 32,
  rowMinHeight: 64,
  rowPaddingVertical: 12,
  rowPaddingHorizontal: 16,
  rowGap: 10,
  controlGap: 8,
} as const

export const radii = {
  card: 16,
  tile: 12,
  pill: 999,
} as const

export const sizes = {
  tile: 40,
  statusPillHeight: 24,
  statusDot: 6,
  fab: 56,
  bottomNavHeight: 68,
  bottomNavPadding: 6,
  bottomNavBottom: 14,
  bottomNavSideMargin: 16,
  iconSize: 20,
  iconStroke: 1.75,
  sparkline: { width: 48, height: 20, stroke: 1.5 },
  // Overlays
  bottomSheetHeight: 280,
  bottomSheetBorderRadius: 16,
  dialogWidth: 260,
  dialogPadding: 20,
  dialogBorderRadius: 16,
  toastHeight: 52,
  toastPaddingHorizontal: 16,
  toastBorderRadius: 12,
  toastDurationMs: 4000,
  // Kit sizing used by existing components
  badgeHeight: 24,
  badgePaddingVertical: 4,
  badgePaddingHorizontal: 8,
  buttonMinHeight: 48,
  check: 24,
  toggleTrack: { width: 50, height: 28 },
  toggleThumb: 20,
  inputMinHeight: 48,
  otpCell: 48,
  otpCellGap: 8,
  // Metrics
  metricCellMinHeight: 82,
  metricCellPadding: 12,
  metricCellGap: 10,
} as const

export const borderWidths = {
  hairline: 1,
  strong: 1,
} as const

// ---------------------------------------------------------------------------
// Theme
// ---------------------------------------------------------------------------
export const theme = {
  colors,
  fontFamily,
  typography,
  spacing,
  radii,
  sizes,
  borderWidths,
} as const

export type Theme = typeof theme

// `useColorScheme` is imported to keep the hook signature future-proof for a
// dark/light switch; v1 is dark-only so the scheme is ignored here.
export function useTheme(): Theme {
  return theme
}
