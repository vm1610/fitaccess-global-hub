import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, MapPin, Star, Zap, AlertCircle, CheckCircle } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import { useState } from "react";
import { useVenue } from "../../hooks/useVenue";
import { useAuth } from "../../hooks/useAuth";
import { useSubscription } from "../../hooks/useSubscription";
import { VENUE_CATEGORIES, CATEGORY_COLORS } from "../../constants";
import { colors, spacing, radius, fontSize } from "../../theme";
import { supabase } from "../../lib/supabase";

/**
 * Venue detail screen — displays full information for a single venue.
 * Navigated to via router.push(`/venue/${venue.id}`).
 */
export default function VenueDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const { venue, loading, error } = useVenue(id ?? null);
  const { creditsRemaining, isUnlimited, subscription } = useSubscription(user?.id ?? null);

  const [booking, setBooking] = useState<"idle" | "loading" | "success">("idle");

  const categoryColor =
    venue ? (CATEGORY_COLORS[venue.category] ?? colors.brand) : colors.brand;
  const categoryEmoji =
    venue
      ? (VENUE_CATEGORIES.find((c) => c.id === venue.category)?.emoji ?? "🏟️")
      : "🏟️";

  const canBook =
    !!subscription &&
    (isUnlimited || creditsRemaining >= (venue?.credits_required ?? 0));

  async function handleBook() {
    if (!user?.id || !venue) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    const creditsLabel = isUnlimited ? "unlimited access" : "1 check-in";

    Alert.alert(
      "Confirm Booking",
      `Book a visit to ${venue.name}?\n\nThis uses ${creditsLabel}.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Book Now",
          onPress: async () => {
            setBooking("loading");
            const { error: rpcError } = await supabase.rpc("book_venue", {
              p_user_id: user.id,
              p_venue_id: venue.id,
              p_credits_required: venue.credits_required,
            });

            if (rpcError) {
              setBooking("idle");
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
              const msg =
                rpcError.message === "no_active_subscription"
                  ? "You need an active plan to book."
                  : rpcError.message === "insufficient_credits"
                  ? "Not enough credits. Upgrade your plan to continue."
                  : "Booking failed. Please try again.";
              Alert.alert("Couldn't Book", msg, [
                rpcError.message === "insufficient_credits"
                  ? { text: "Upgrade Plan", onPress: () => router.push("/plans") }
                  : { text: "OK" },
              ]);
            } else {
              setBooking("success");
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            }
          },
        },
      ]
    );
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingWrapper}>
          <ActivityIndicator size="large" color={colors.brand} />
        </View>
      </SafeAreaView>
    );
  }

  if (error || !venue) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.backRow}>
          <TouchableOpacity
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.back();
            }}
            style={styles.backButton}
            activeOpacity={0.75}
          >
            <ArrowLeft size={20} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>
        <View style={styles.errorWrapper}>
          <AlertCircle size={40} color={colors.error} />
          <Text style={styles.errorTitle}>Venue not found</Text>
          <Text style={styles.errorSubtitle}>
            {error ?? "This venue may no longer be available."}
          </Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => router.back()}
            activeOpacity={0.75}
          >
            <Text style={styles.retryButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* Hero area */}
        <View style={[styles.hero, { backgroundColor: `${categoryColor}22` }]}>
          {/* Back button */}
          <TouchableOpacity
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.back();
            }}
            style={styles.backButton}
            activeOpacity={0.75}
          >
            <ArrowLeft size={20} color={colors.textPrimary} />
          </TouchableOpacity>

          <Text style={styles.heroEmoji}>{categoryEmoji}</Text>
        </View>

        {/* Main content */}
        <View style={styles.content}>
          {/* Title + category badge */}
          <View style={styles.titleRow}>
            <Text style={styles.venueName} numberOfLines={2}>
              {venue.name}
            </Text>
            <View style={[styles.categoryBadge, { backgroundColor: `${categoryColor}33` }]}>
              <Text style={[styles.categoryBadgeText, { color: categoryColor }]}>
                {venue.category}
              </Text>
            </View>
          </View>

          {/* Location */}
          <View style={styles.locationRow}>
            <MapPin size={14} color={colors.textSecondary} />
            <Text style={styles.locationText}>
              {venue.city}, {venue.country}
            </Text>
          </View>

          {/* Stats row: rating + credits */}
          <View style={styles.statsRow}>
            {venue.rating !== null && (
              <View style={styles.statCard}>
                <Star size={16} color={colors.yellow} fill={colors.yellow} />
                <Text style={styles.statValue}>{venue.rating.toFixed(1)}</Text>
                {venue.rating_count !== null && (
                  <Text style={styles.statLabel}>
                    ({venue.rating_count} reviews)
                  </Text>
                )}
              </View>
            )}
            <View style={[styles.statCard, styles.creditsCard]}>
              <Zap size={16} color={colors.brand} />
              <Text style={[styles.statValue, styles.creditsValue]}>1</Text>
              <Text style={styles.statLabel}>check-in</Text>
            </View>
          </View>

          {/* Description */}
          {venue.description && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>About</Text>
              <Text style={styles.description}>{venue.description}</Text>
            </View>
          )}

          {/* Amenities */}
          {venue.amenities && venue.amenities.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Amenities</Text>
              <View style={styles.chipsRow}>
                {venue.amenities.map((amenity: string) => (
                  <View key={amenity} style={styles.chip}>
                    <Text style={styles.chipText}>{amenity}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Address */}
          {venue.address && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Address</Text>
              <Text style={styles.addressText}>{venue.address}</Text>
            </View>
          )}

          {/* Booking success state */}
          {booking === "success" && (
            <View style={styles.successCard}>
              <CheckCircle size={20} color={colors.success} />
              <View style={styles.successText}>
                <Text style={styles.successTitle}>You're booked!</Text>
                <Text style={styles.successSubtitle}>
                  Show your QR code at the front desk to check in.
                </Text>
              </View>
            </View>
          )}

          {/* Book Now button */}
          {booking === "success" ? (
            <TouchableOpacity
              style={styles.qrButton}
              onPress={() => router.push("/(tabs)/qr")}
              activeOpacity={0.8}
            >
              <Zap size={18} color={colors.textPrimary} />
              <Text style={styles.bookButtonText}>View QR Code</Text>
            </TouchableOpacity>
          ) : booking === "loading" ? (
            <View style={[styles.bookButton, styles.bookButtonLoading]}>
              <ActivityIndicator size="small" color={colors.textPrimary} />
              <Text style={styles.bookButtonText}>Booking...</Text>
            </View>
          ) : !subscription ? (
            <TouchableOpacity
              style={styles.bookButton}
              onPress={() => router.push("/plans")}
              activeOpacity={0.8}
            >
              <Zap size={18} color={colors.textPrimary} />
              <Text style={styles.bookButtonText}>Get a Plan to Book</Text>
            </TouchableOpacity>
          ) : !canBook ? (
            <TouchableOpacity
              style={[styles.bookButton, styles.bookButtonWarning]}
              onPress={() => router.push("/plans")}
              activeOpacity={0.8}
            >
              <Zap size={18} color={colors.textPrimary} />
              <Text style={styles.bookButtonText}>
                No check-ins left — Upgrade Plan
              </Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.bookButton}
              onPress={handleBook}
              activeOpacity={0.8}
            >
              <Zap size={18} color={colors.textPrimary} />
              <Text style={styles.bookButtonText}>Book Now</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flex: 1,
  },
  loadingWrapper: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  errorWrapper: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
  errorTitle: {
    color: colors.textPrimary,
    fontSize: fontSize.lg,
    fontWeight: "700",
    textAlign: "center",
  },
  errorSubtitle: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    textAlign: "center",
  },
  retryButton: {
    marginTop: spacing.sm,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radius.full,
  },
  retryButtonText: {
    color: colors.textPrimary,
    fontSize: fontSize.sm,
    fontWeight: "600",
  },
  backRow: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
  },
  // Hero
  hero: {
    height: 240,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  backButton: {
    position: "absolute",
    top: spacing.md,
    left: spacing.md,
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: "rgba(15, 23, 42, 0.7)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  heroEmoji: {
    fontSize: 72,
  },
  // Content
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  venueName: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: fontSize.xxl,
    fontWeight: "700",
    lineHeight: 30,
  },
  categoryBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
    marginTop: 4,
  },
  categoryBadgeText: {
    fontSize: fontSize.xs,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: spacing.lg,
  },
  locationText: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
  },
  // Stats
  statsRow: {
    flexDirection: "row",
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  statCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
  },
  creditsCard: {
    flex: 1,
  },
  statValue: {
    color: colors.textPrimary,
    fontSize: fontSize.base,
    fontWeight: "700",
  },
  creditsValue: {
    color: colors.brand,
  },
  statLabel: {
    color: colors.textSecondary,
    fontSize: fontSize.xs,
  },
  // Sections
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: fontSize.base,
    fontWeight: "700",
    marginBottom: spacing.sm,
  },
  description: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    lineHeight: 20,
  },
  addressText: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    lineHeight: 20,
  },
  // Amenity chips
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  chip: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  chipText: {
    color: colors.textSecondary,
    fontSize: fontSize.xs,
    fontWeight: "500",
  },
  // Success card
  successCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    backgroundColor: `${colors.success}15`,
    borderWidth: 1,
    borderColor: `${colors.success}40`,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  successText: {
    flex: 1,
  },
  successTitle: {
    color: colors.success,
    fontSize: fontSize.base,
    fontWeight: "700",
    marginBottom: 2,
  },
  successSubtitle: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    lineHeight: 18,
  },
  // Book button
  bookButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    backgroundColor: colors.brand,
    paddingVertical: 16,
    borderRadius: radius.lg,
    marginTop: spacing.sm,
  },
  bookButtonLoading: {
    opacity: 0.7,
  },
  bookButtonWarning: {
    backgroundColor: "#b45309",
  },
  bookButtonText: {
    color: colors.textPrimary,
    fontSize: fontSize.base,
    fontWeight: "700",
  },
  qrButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    backgroundColor: colors.success,
    paddingVertical: 16,
    borderRadius: radius.lg,
    marginTop: spacing.sm,
  },
});
