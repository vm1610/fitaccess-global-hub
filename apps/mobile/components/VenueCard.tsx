import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import type { Venue } from "../lib/database.types";
import { VENUE_CATEGORIES, CATEGORY_COLORS } from "../constants";
import { colors, fontSize, spacing, radius, shadows } from "../theme";

interface VenueCardProps {
  venue: Venue;
  onPress: (venue: Venue) => void;
  variant?: "full" | "compact";
}

/** Maps ISO-3166 alpha-2 country codes to flag emoji. */
function countryFlag(code: string | null | undefined): string {
  if (!code) return "🌍";
  const map: Record<string, string> = {
    US: "🇺🇸",
    TH: "🇹🇭",
    SG: "🇸🇬",
    GB: "🇬🇧",
    AU: "🇦🇺",
    DE: "🇩🇪",
    FR: "🇫🇷",
    JP: "🇯🇵",
    AE: "🇦🇪",
    IN: "🇮🇳",
  };
  return map[code.toUpperCase()] ?? "🌍";
}

/**
 * Reusable venue card used on Explore and Browse screens.
 * Pass variant="compact" for list rows, default is full card with image area.
 *
 * @example
 * <VenueCard venue={venue} onPress={(v) => router.push(`/venue/${v.id}`)} />
 */
export function VenueCard({ venue, onPress, variant = "full" }: VenueCardProps) {
  const emoji =
    VENUE_CATEGORIES.find((c) => c.id === venue.category)?.emoji ?? "🏟️";
  const color =
    CATEGORY_COLORS[venue.category as keyof typeof CATEGORY_COLORS] ?? colors.brand;

  if (variant === "compact") {
    return (
      <TouchableOpacity
        style={styles.compactCard}
        onPress={() => onPress(venue)}
        activeOpacity={0.75}
      >
        <View style={[styles.compactIcon, { backgroundColor: `${color}22` }]}>
          <Text style={styles.emoji}>{emoji}</Text>
        </View>

        <View style={styles.compactInfo}>
          <Text style={styles.compactName} numberOfLines={1}>
            {venue.name}
          </Text>
          <Text style={styles.compactMeta}>
            {venue.city}, {venue.country} · {venue.category}
          </Text>
        </View>

        <View style={styles.compactRight}>
          <Text style={styles.rating}>★ {venue.rating}</Text>
          <Text style={styles.credits}>{venue.credits_required} cr</Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={styles.fullCard}
      onPress={() => onPress(venue)}
      activeOpacity={0.75}
    >
      {/* Image area with pseudo-gradient overlay */}
      <View style={[styles.imageArea, { backgroundColor: `${color}33` }]}>
        <Text style={styles.fullEmoji}>{emoji}</Text>

        {/* Gradient overlay: transparent → surface color */}
        <View style={styles.imageGradient} />

        {/* Credits pill — top-right absolute */}
        <View style={styles.creditsBadge}>
          <Text style={styles.creditsBadgeText}>
            {venue.credits_required} cr
          </Text>
        </View>
      </View>

      {/* Card body */}
      <View style={styles.fullBody}>
        <View style={styles.fullTitleRow}>
          <Text style={styles.fullName} numberOfLines={1}>
            {venue.name}
          </Text>
          <View style={styles.ratingPill}>
            <Text style={styles.ratingStarFilled}>★</Text>
            <Text style={styles.ratingValue}>{venue.rating}</Text>
          </View>
        </View>

        <Text style={styles.fullLocation}>
          {countryFlag(venue.country)} {venue.city}
          {venue.country ? `, ${venue.country}` : ""}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  // ─── Compact variant ────────────────────────────────────────────────────
  compactCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.md,
    flexDirection: "row",
    alignItems: "center",
  },
  compactIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.md,
  },
  emoji: {
    fontSize: 22,
  },
  compactInfo: {
    flex: 1,
  },
  compactName: {
    color: colors.textPrimary,
    fontWeight: "600",
    fontSize: fontSize.sm,
    marginBottom: 2,
  },
  compactMeta: {
    color: colors.textSecondary,
    fontSize: fontSize.xs,
  },
  compactRight: {
    alignItems: "flex-end",
  },
  rating: {
    color: colors.yellow,
    fontSize: fontSize.xs,
    marginBottom: 4,
  },
  credits: {
    color: "#818cf8",
    fontSize: fontSize.xs,
    fontWeight: "600",
  },

  // ─── Full variant ────────────────────────────────────────────────────────
  fullCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    overflow: "hidden",
    ...shadows.md,
  },
  imageArea: {
    height: 200,
    alignItems: "center",
    justifyContent: "center",
  },
  fullEmoji: {
    fontSize: 52,
    zIndex: 1,
  },
  imageGradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
    backgroundColor: colors.surface,
    opacity: 0.55,
  },
  creditsBadge: {
    position: "absolute",
    top: 12,
    right: 12,
    backgroundColor: "rgba(15, 23, 42, 0.82)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: "rgba(99, 102, 241, 0.4)",
  },
  creditsBadgeText: {
    color: "#a5b4fc",
    fontSize: fontSize.xs,
    fontWeight: "700",
  },
  fullBody: {
    padding: spacing.md,
    paddingTop: 12,
  },
  fullTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  fullName: {
    color: colors.textPrimary,
    fontWeight: "700",
    fontSize: 17,
    flex: 1,
    marginRight: spacing.sm,
  },
  ratingPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(250, 204, 21, 0.12)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  ratingStarFilled: {
    color: colors.yellow,
    fontSize: fontSize.xs,
    marginRight: 3,
  },
  ratingValue: {
    color: colors.yellow,
    fontSize: fontSize.xs,
    fontWeight: "700",
  },
  fullLocation: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    textTransform: "capitalize",
  },
});
