import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import type { Venue } from "../lib/database.types";
import { VENUE_CATEGORIES, CATEGORY_COLORS } from "../constants";
import { colors, fontSize, spacing, radius } from "../theme";

interface VenueCardProps {
  venue: Venue;
  onPress: (venue: Venue) => void;
  variant?: "full" | "compact";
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
        <View
          style={[styles.compactIcon, { backgroundColor: `${color}22` }]}
        >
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
      <View style={[styles.imageArea, { backgroundColor: `${color}22` }]}>
        <Text style={styles.fullEmoji}>{emoji}</Text>
      </View>

      <View style={styles.fullBody}>
        <View style={styles.fullTitleRow}>
          <Text style={styles.fullName} numberOfLines={1}>
            {venue.name}
          </Text>
          <Text style={styles.fullRating}>★ {venue.rating}</Text>
        </View>

        <View style={styles.fullMetaRow}>
          <Text style={styles.fullMeta}>
            {venue.city} · {venue.category}
          </Text>
          <View style={styles.creditRow}>
            <View style={[styles.dot, { backgroundColor: color }]} />
            <Text style={styles.fullMeta}>{venue.credits_required} credits</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  // Compact variant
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
  // Full variant
  fullCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    overflow: "hidden",
  },
  imageArea: {
    height: 176,
    alignItems: "center",
    justifyContent: "center",
  },
  fullEmoji: {
    fontSize: 48,
  },
  fullBody: {
    padding: spacing.md,
  },
  fullTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  fullName: {
    color: colors.textPrimary,
    fontWeight: "600",
    fontSize: fontSize.base,
    flex: 1,
    marginRight: spacing.sm,
  },
  fullRating: {
    color: colors.yellow,
    fontSize: fontSize.sm,
  },
  fullMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  fullMeta: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    textTransform: "capitalize",
  },
  creditRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
});
