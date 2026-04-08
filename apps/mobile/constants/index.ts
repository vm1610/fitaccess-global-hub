// ─── App-wide constants ───────────────────────────────────────────────────────
// Single source of truth. Never use magic strings/numbers in components.

export const APP_NAME = "FitAccess";

// ─── QR Tokens ───────────────────────────────────────────────────────────────
export const QR_TOKEN_TTL_SECONDS = 300; // 5 minutes
export const QR_TOKEN_PREFIX = "FA";

// ─── Venue Categories ─────────────────────────────────────────────────────────
export const VENUE_CATEGORIES = [
  { id: "all",      label: "All",       emoji: "🏅" },
  { id: "gym",      label: "Gym",       emoji: "🏋️" },
  { id: "climbing", label: "Climbing",  emoji: "🧗" },
  { id: "swim",     label: "Swimming",  emoji: "🏊" },
  { id: "yoga",     label: "Yoga",      emoji: "🧘" },
  { id: "mma",      label: "MMA",       emoji: "🥊" },
  { id: "spin",     label: "Spin",      emoji: "🚴" },
  { id: "pilates",  label: "Pilates",   emoji: "🤸" },
  { id: "hiit",     label: "HIIT",      emoji: "🔥" },
] as const;

export type VenueCategoryId = (typeof VENUE_CATEGORIES)[number]["id"];

export const CATEGORY_COLORS: Record<string, string> = {
  all:      "#6366f1",
  gym:      "#6366f1",
  climbing: "#f97316",
  swim:     "#06b6d4",
  yoga:     "#a78bfa",
  mma:      "#ef4444",
  spin:     "#3b82f6",
  pilates:  "#ec4899",
  hiit:     "#f59e0b",
};

// ─── Subscription Plans ────────────────────────────────────────────────────────
export const PLAN_SLUGS = {
  STARTER:   "starter",
  EXPLORER:  "explorer",
  UNLIMITED: "unlimited",
} as const;

export type PlanSlug = (typeof PLAN_SLUGS)[keyof typeof PLAN_SLUGS];

// ─── Booking Statuses ─────────────────────────────────────────────────────────
export const BOOKING_STATUS = {
  CONFIRMED:   "confirmed",
  CHECKED_IN:  "checked_in",
  CANCELLED:   "cancelled",
  NO_SHOW:     "no_show",
} as const;

export type BookingStatus = (typeof BOOKING_STATUS)[keyof typeof BOOKING_STATUS];

// ─── Colors (design system) ───────────────────────────────────────────────────
export const COLORS = {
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
} as const;
