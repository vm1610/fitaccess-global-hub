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
import { ArrowLeft, MapPin, Star, Zap, AlertCircle, CheckCircle, Shield } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import { useState } from "react";
import { useVenue } from "../../hooks/useVenue";
import { useAuth } from "../../hooks/useAuth";
import { useSubscription } from "../../hooks/useSubscription";
import { VENUE_CATEGORIES, CATEGORY_COLORS } from "../../constants";
import { colors, spacing, radius, fontSize, shadows } from "../../theme";
import { supabase } from "../../lib/supabase";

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
  const categoryLabel =
    venue
      ? (VENUE_CATEGORIES.find((c) => c.id === venue.category)?.label ?? venue.category)
      : "";

  const canBook =
    !!subscription &&
    (isUnlimited || creditsRemaining >= (venue?.credits_required ?? 0));

  async function handleBook() {
    if (!user?.id || !venue) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    const creditsLabel = isUnlimited ? "unlimited access" : "1 check-in from your plan";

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
                  ? "No check-ins left. Upgrade your plan to continue."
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
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButtonStandalone}
          activeOpacity={0.75}
        >
          <ArrowLeft size={20} color={colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.errorWrapper}>
          <AlertCircle size={44} color={colors.error} />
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
        contentContainerStyle={{ paddingBottom: 48 }}
      >
        {/* ── Hero ── */}
        <View style={[styles.hero, { backgroundColor: `${categoryColor}20` }]}>
          {/* Depth rings */}
          <View style={[styles.heroRing, styles.heroRing1, { borderColor: `${categoryColor}15` }]} />
          <View style={[styles.heroRing, styles.heroRing2, { borderColor: `${categoryColor}0a` }]} />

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

          {/* Category label top-right */}
          <View style={[styles.heroCategoryTag, { backgroundColor: `${categoryColor}cc` }]}>
            <Text style={styles.heroCategoryText}>{categoryLabel}</Text>
          </View>

          <Text style={styles.heroEmoji}>{categoryEmoji}</Text>

          {/* Bottom gradient fade */}
          <View style={styles.heroGradient} />
        </View>

        {/* ── Content ── */}
        <View style={styles.content}>

          {/* Title row */}
          <View style={styles.titleRow}>
            <Text style={styles.venueName} numberOfLines={2}>
              {venue.name}
            </Text>
          </View>

          {/* Location row */}
          <View style={styles.locationRow}>
            <MapPin size={13} color={colors.textMuted} />
            <Text style={styles.locationText}>
              {venue.city}, {venue.country}
            </Text>
          </View>

          {/* Stats row */}
          <View style={styles.statsRow}>
            {venue.rating != null && (
              <View style={styles.statCard}>
                <Star size={14} color={colors.yellow} fill={colors.yellow} />
                <Text style={styles.statValue}>{venue.rating.toFixed(1)}</Text>
                {venue.rating_count != null && (
                  <Text style={styles.statSub}>{venue.rating_count} reviews</Text>
                )}
              </View>
            )}
            <View style={[styles.statCard, { flex: 1 }]}>
              <Zap size={14} color={colors.brand} />
              <Text style={[styles.statValue, { color: colors.brand }]}>1 check-in</Text>
              <Text style={styles.statSub}>per visit</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: "rgba(34,197,94,0.08)", borderColor: "rgba(34,197,94,0.2)" }]}>
              <Shield size={14} color={colors.success} />
              <Text style={[styles.statValue, { color: colors.success }]}>Verified</Text>
            </View>
          </View>

          {/* About */}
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
              <View style={styles.addressCard}>
                <MapPin size={14} color={colors.textMuted} />
                <Text style={styles.addressText}>{venue.address}</Text>
              </View>
            </View>
          )}

          {/* How it works reminder */}
          <View style={styles.howItWorksCard}>
            {["Walk in and approach the front desk", "Open the QR tab and show your code", "Staff scans it — you're checked in"].map((step, i) => (
              <View key={i} style={[styles.howRow, i < 2 && styles.howRowBorder]}>
                <View style={[styles.howBadge, { backgroundColor: categoryColor }]}>
                  <Text style={styles.howNumber}>{i + 1}</Text>
                </View>
                <Text style={styles.howText}>{step}</Text>
              </View>
            ))}
          </View>

          {/* Booking success card */}
          {booking === "success" && (
            <View style={styles.successCard}>
              <CheckCircle size={22} color={colors.success} />
              <View style={styles.successText}>
                <Text style={styles.successTitle}>You're booked!</Text>
                <Text style={styles.successSubtitle}>
                  Head over to the QR tab and show the code at the front desk.
                </Text>
              </View>
            </View>
          )}

          {/* CTA button */}
          {booking === "success" ? (
            <TouchableOpacity
              style={[styles.ctaButton, { backgroundColor: colors.success }]}
              onPress={() => router.push("/(tabs)/qr")}
              activeOpacity={0.8}
            >
              <Zap size={18} color="#fff" />
              <Text style={styles.ctaButtonText}>View My QR Code</Text>
            </TouchableOpacity>
          ) : booking === "loading" ? (
            <View style={[styles.ctaButton, styles.ctaButtonLoading]}>
              <ActivityIndicator size="small" color="#fff" />
              <Text style={styles.ctaButtonText}>Booking…</Text>
            </View>
          ) : !subscription ? (
            <TouchableOpacity
              style={[styles.ctaButton, styles.ctaButtonSecondary]}
              onPress={() => router.push("/plans")}
              activeOpacity={0.8}
            >
              <Zap size={18} color={colors.textPrimary} />
              <Text style={styles.ctaButtonText}>Get a Plan to Book</Text>
            </TouchableOpacity>
          ) : !canBook ? (
            <TouchableOpacity
              style={[styles.ctaButton, { backgroundColor: "#92400e" }]}
              onPress={() => router.push("/plans")}
              activeOpacity={0.8}
            >
              <Zap size={18} color="#fff" />
              <Text style={styles.ctaButtonText}>No check-ins left — Upgrade</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.ctaButton}
              onPress={handleBook}
              activeOpacity={0.8}
            >
              <Zap size={18} color="#fff" />
              <Text style={styles.ctaButtonText}>Book Now — 1 Check-in</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  loadingWrapper: { flex: 1, alignItems: "center", justifyContent: "center" },

  backButtonStandalone: {
    margin: spacing.md,
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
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

  // ─── Hero ──────────────────────────────────────────────────────────────────
  hero: {
    height: 260,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    overflow: "hidden",
  },
  heroRing: {
    position: "absolute",
    borderWidth: 1,
    borderRadius: 9999,
  },
  heroRing1: { width: 200, height: 200 },
  heroRing2: { width: 320, height: 320 },
  backButton: {
    position: "absolute",
    top: spacing.md,
    left: spacing.md,
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: "rgba(15, 23, 42, 0.75)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
    ...shadows.sm,
  },
  heroCategoryTag: {
    position: "absolute",
    top: spacing.md,
    right: spacing.md,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radius.full,
    zIndex: 10,
  },
  heroCategoryText: {
    color: "#fff",
    fontSize: fontSize.xs,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  heroEmoji: {
    fontSize: 80,
    zIndex: 1,
  },
  heroGradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
    backgroundColor: colors.background,
    opacity: 0.7,
  },

  // ─── Content ───────────────────────────────────────────────────────────────
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  titleRow: {
    marginBottom: 6,
  },
  venueName: {
    color: colors.textPrimary,
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.5,
    lineHeight: 32,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: spacing.lg,
  },
  locationText: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
  },

  // ─── Stats ─────────────────────────────────────────────────────────────────
  statsRow: {
    flexDirection: "row",
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  statCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
  },
  statValue: {
    color: colors.textPrimary,
    fontSize: fontSize.sm,
    fontWeight: "700",
  },
  statSub: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
  },

  // ─── Sections ──────────────────────────────────────────────────────────────
  section: { marginBottom: spacing.lg },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: fontSize.base,
    fontWeight: "700",
    marginBottom: spacing.sm,
  },
  description: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    lineHeight: 22,
  },

  // ─── Amenity chips ──────────────────────────────────────────────────────────
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  chipText: {
    color: colors.textSecondary,
    fontSize: fontSize.xs,
    fontWeight: "500",
  },

  // ─── Address ────────────────────────────────────────────────────────────────
  addressCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
  },
  addressText: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    lineHeight: 20,
    flex: 1,
  },

  // ─── How it works ────────────────────────────────────────────────────────────
  howItWorksCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
    marginBottom: spacing.lg,
    overflow: "hidden",
  },
  howRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: spacing.md,
  },
  howRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.05)",
  },
  howBadge: {
    width: 24,
    height: 24,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  howNumber: {
    color: "#fff",
    fontSize: fontSize.xs,
    fontWeight: "800",
  },
  howText: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    flex: 1,
  },

  // ─── Success ────────────────────────────────────────────────────────────────
  successCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    backgroundColor: "rgba(34,197,94,0.1)",
    borderWidth: 1,
    borderColor: "rgba(34,197,94,0.3)",
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  successText: { flex: 1 },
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

  // ─── CTA Button ─────────────────────────────────────────────────────────────
  ctaButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.brand,
    paddingVertical: 18,
    borderRadius: radius.lg,
    marginTop: spacing.sm,
    ...shadows.md,
  },
  ctaButtonLoading: {
    opacity: 0.7,
  },
  ctaButtonSecondary: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.brand,
  },
  ctaButtonText: {
    color: "#fff",
    fontSize: fontSize.base,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
});
