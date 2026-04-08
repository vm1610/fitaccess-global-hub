// ─── Design System ─────────────────────────────────────────────────────────
// Single source of truth for all colors, spacing, and typography.
// Use these instead of hardcoded values anywhere in the app.

export const colors = {
  background:    "#0f172a",
  surface:       "#1e293b",
  surfaceAlt:    "#334155",
  border:        "#1e293b",
  textPrimary:   "#f8fafc",
  textSecondary: "#94a3b8",
  textMuted:     "#475569",
  brand:         "#6366f1",
  brandDark:     "#4f46e5",
  success:       "#22c55e",
  error:         "#ef4444",
  warning:       "#f59e0b",
  yellow:        "#facc15",
  orange:        "#f97316",
  cyan:          "#06b6d4",
  purple:        "#a78bfa",
  pink:          "#ec4899",
  blue:          "#3b82f6",
} as const;

export const spacing = {
  xs:   4,
  sm:   8,
  md:   16,
  lg:   20,
  xl:   24,
  xxl:  32,
} as const;

export const radius = {
  sm:   8,
  md:   12,
  lg:   16,
  xl:   20,
  full: 999,
} as const;

export const fontSize = {
  xs:   11,
  sm:   13,
  base: 15,
  lg:   17,
  xl:   20,
  xxl:  24,
  xxxl: 32,
} as const;

export const shadows = {
  sm: { shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.3, shadowRadius: 3, elevation: 3 },
  md: { shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 8, elevation: 6 },
  lg: { shadowColor: "#000", shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.5, shadowRadius: 16, elevation: 10 },
} as const;

export const gradients = {
  brand: ["#6366f1", "#8b5cf6"],
  dark:  ["#0f172a", "#1e293b"],
  card:  ["#1e293b", "#0f172a"],
} as const;
