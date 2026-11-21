/**
 * IHSANKU Design System — Spacing, Grid, Border Radius, & Touch Targets
 * Memastikan area sentuh minimum 48x48 dp untuk aksesibilitas dan penggunaan satu tangan.
 */
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
} as const;

export const TouchTarget = {
  minSize: 48, // Standar minimum aksesibilitas mobile (48x48 dp)
  buttonHeight: 48,
  inputHeight: 48,
} as const;
