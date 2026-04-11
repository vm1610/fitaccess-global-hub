import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { MapPin, Star, Navigation } from "lucide-react-native";
import type { Venue } from "../lib/database.types";
import { VENUE_CATEGORIES, CATEGORY_COLORS } from "../constants";
import { colors, fontSize, spacing, radius, shadows } from "../theme";
import { distanceKm, formatDistance, CLASS_CATEGORIES } from "../hooks/useVenueSessions";

interface VenueCardProps {
  venue: Venue;
  onPress: (venue: Venue) => void;
  variant?: "full" | "compact";
  userLat?: number;
  userLng?: number;
}

/** Maps ISO-3166 alpha-2 country codes to flag emoji. */
function countryFlag(code: string | null | undefined): string {
  if (!code) return "🌍";
  const map: Record<string, string> = {
    US: "🇺🇸", CA: "🇨🇦", TH: "🇹🇭", SG: "🇸🇬",
    GB: "🇬🇧", AU: "🇦🇺", DE: "🇩🇪", FR: "🇫🇷",
    JP: "🇯🇵", AE: "🇦🇪", IN: "🇮🇳",
  };
  return map[code.toUpperCase()] ?? "🌍";
}

export function VenueCard({ venue, onPress, variant = "full", userLat, userLng }: VenueCardProps) {
  const emoji =
    VENUE_CATEGORIES.find((c) => c.id === venue.category)?.emoji ?? "🏟️";
  const color =
    CATEGORY_COLORS[venue.category as keyof typeof CATEGORY_COLORS] ?? colors.brand;
  const categoryLabel =
    VENUE_CATEGORIES.find((c) => c.id === venue.category)?.label ?? venue.category;

  // Distance from user
  const distStr =
    userLat != null && userLng != null && venue.lat != null && venue.lng != null
      ? formatDistance(distanceKm(userLat, userLng, venue.lat, venue.lng))
      : null;

  // Whether venue has scheduled classes
  const hasClasses = CLASS_CATEGORIES.has(venue.category);

  // Show up to 3 amenity preview tags
  const amenityPreview = venue.amenities?.slice(0, 3) ?? [];

  if (variant === "compact") {
    return (
      <TouchableOpacity
        style={styles.compactCard}
        onPress={() => onPress(venue)}
        activeOpacity={0.75}
      >
        {/* Category color stripe */}
        <View style={[styles.compactStripe, { backgroundColor: color }]} />

        <View style={[styles.compactIcon, { backgroundColor: `${color}20` }]}>
          <Text style={styles.emoji}>{emoji}</Text>
        </View>

        <View style={styles.compactInfo}>
          <Text style={styles.compactName} numberOfLines={1}>
            {venue.name}
          </Text>
          <View style={styles.compactMetaRow}>
            <MapPin size={10} color={colors.textMuted} />
            <Text style={styles.compactMeta}>
              {venue.city} · {categoryLabel}
            </Text>
          </View>
        </View>

        <View style={styles.compactRight}>
          <View style={styles.ratingMini}>
            <Text style={styles.ratingStarMini}>★</Text>
            <Text style={styles.ratingTextMini}>{venue.rating?.toFixed(1)}</Text>
          </View>
          {distStr ? (
            <View style={styles.distanceMini}>
              <Navigation size={9} color={colors.brand} />
              <Text style={styles.distanceTextMini}>{distStr}</Text>
            </View>
          ) : (
            <Text style={styles.creditsMini}>1 check-in</Text>
          )}
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={styles.fullCard}
      onPress={() => onPress(venue)}
      activeOpacity={0.8}
    >
      {/* Image area */}
      <View style={[styles.imageArea, { backgroundColor: `${color}28` }]}>
        {/* Subtle radial depth rings */}
        <View style={[styles.depthRing, styles.depthRing1, { borderColor: `${color}18` }]} />
        <View style={[styles.depthRing, styles.depthRing2, { borderColor: `${color}10` }]} />

        <Text style={styles.fullEmoji}>{emoji}</Text>

        <View style={styles.imageGradient} />

        {/* Top-left: category label */}
        <View style={[styles.categoryTag, { backgroundColor: `${color}cc` }]}>
          <Text style={styles.categoryTagText}>{categoryLabel}</Text>
        </View>

        {/* Top-right: check-in badge */}
        <View style={styles.creditsBadge}>
          <Text style={styles.creditsBadgeText}>1 check-in</Text>
        </View>
      </View>

      {/* Card body */}
      <View style={styles.fullBody}>
        <View style={styles.fullTitleRow}>
          <Text style={styles.fullName} numberOfLines={1}>
            {venue.name}
          </Text>
          <View style={styles.ratingPill}>
            <Star size={10} color={colors.yellow} fill={colors.yellow} />
            <Text style={styles.ratingValue}>{venue.rating?.toFixed(1)}</Text>
            {venue.rating_count != null && (
              <Text style={styles.ratingCount}>({venue.rating_count})</Text>
            )}
          </View>
        </View>

        <View style={styles.locationRow}>
          <MapPin size={11} color={colors.textMuted} />
          <Text style={styles.fullLocation}>
            {countryFlag(venue.country)} {venue.city}
          </Text>
          {distStr && (
            <View style={styles.distancePill}>
              <Navigation size={9} color={colors.brand} />
              <Text style={styles.distancePillText}>{distStr}</Text>
            </View>
          )}
          {hasClasses && (
            <View style={styles.classPill}>
              <Text style={styles.classPillText}>Classes</Text>
            </View>
          )}
        </View>

        {/* Amenity preview */}
        {amenityPreview.length > 0 && (
          <View style={styles.amenityRow}>
            {amenityPreview.map((a) => (
              <View key={a} style={styles.amenityTag}>
                <Text style={styles.amenityTagText}>{a}</Text>
              </View>
            ))}
            {(venue.amenities?.length ?? 0) > 3 && (
              <View style={[styles.amenityTag, styles.amenityTagMore]}>
                <Text style={styles.amenityTagMoreText}>
                  +{(venue.amenities?.length ?? 0) - 3}
                </Text>
              </View>
            )}
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  // ─── Compact variant ──────────────────────────────────────────────────────
  compactCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.04)",
  },
  compactStripe: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
    borderTopLeftRadius: radius.xl,
    borderBottomLeftRadius: radius.xl,
  },
  compactIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.md,
    marginLeft: 8,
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
    marginBottom: 3,
  },
  compactMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  compactMeta: {
    color: colors.textSecondary,
    fontSize: fontSize.xs,
    textTransform: "capitalize",
  },
  compactRight: {
    alignItems: "flex-end",
    gap: 4,
  },
  ratingMini: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  ratingStarMini: {
    color: colors.yellow,
    fontSize: fontSize.xs,
  },
  ratingTextMini: {
    color: colors.yellow,
    fontSize: fontSize.xs,
    fontWeight: "700",
  },
  creditsMini: {
    color: colors.brand,
    fontSize: fontSize.xs,
    fontWeight: "600",
  },

  // ─── Full variant ─────────────────────────────────────────────────────────
  fullCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
    ...shadows.md,
  },
  imageArea: {
    height: 200,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  depthRing: {
    position: "absolute",
    borderWidth: 1,
    borderRadius: 999,
  },
  depthRing1: {
    width: 160,
    height: 160,
  },
  depthRing2: {
    width: 220,
    height: 220,
  },
  fullEmoji: {
    fontSize: 58,
    zIndex: 1,
  },
  imageGradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 90,
    backgroundColor: colors.surface,
    opacity: 0.6,
  },
  categoryTag: {
    position: "absolute",
    top: 12,
    left: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  categoryTagText: {
    color: "#fff",
    fontSize: fontSize.xs,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  creditsBadge: {
    position: "absolute",
    top: 12,
    right: 12,
    backgroundColor: "rgba(15, 23, 42, 0.85)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: "rgba(99, 102, 241, 0.45)",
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
    gap: 3,
    backgroundColor: "rgba(250, 204, 21, 0.1)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  ratingValue: {
    color: colors.yellow,
    fontSize: fontSize.xs,
    fontWeight: "700",
  },
  ratingCount: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginBottom: 10,
  },
  fullLocation: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
  },
  amenityRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  amenityTag: {
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  amenityTagText: {
    color: colors.textMuted,
    fontSize: 11,
  },
  amenityTagMore: {
    backgroundColor: "rgba(99,102,241,0.1)",
    borderColor: "rgba(99,102,241,0.2)",
  },
  amenityTagMoreText: {
    color: colors.brand,
    fontSize: 11,
    fontWeight: "600",
  },
  distanceMini: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  distanceTextMini: {
    color: colors.brand,
    fontSize: fontSize.xs,
    fontWeight: "600",
  },
  distancePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "rgba(99,102,241,0.12)",
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radius.full,
    marginLeft: 6,
  },
  distancePillText: {
    color: colors.brand,
    fontSize: 10,
    fontWeight: "700",
  },
  classPill: {
    backgroundColor: "rgba(34,197,94,0.1)",
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radius.full,
    marginLeft: 4,
  },
  classPillText: {
    color: colors.success,
    fontSize: 10,
    fontWeight: "700",
  },
});
