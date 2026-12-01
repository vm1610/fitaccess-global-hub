import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ArrowLeft, MapPin, Star, Zap, AlertCircle,
  CheckCircle, Shield, Navigation, Clock, Users,
} from "lucide-react-native";
import * as Haptics from "expo-haptics";
import { useState } from "react";
import { useVenue } from "../../hooks/useVenue";
import { useAuth } from "../../hooks/useAuth";
import { useSubscription } from "../../hooks/useSubscription";
import { useVenueSessions, CLASS_CATEGORIES } from "../../hooks/useVenueSessions";
import { VENUE_CATEGORIES, CATEGORY_COLORS } from "../../constants";
import { colors, spacing, radius, fontSize, shadows } from "../../theme";
import { supabase } from "../../lib/supabase";

// ─── Category hero images (Unsplash CDN) ─────────────────────────────────────
const CATEGORY_IMAGES: Record<string, string> = {
  gym:      "https://images.unsplash.com/photo-1534438327-d4763f0af28a?auto=format&fit=crop&w=800&q=75",
  yoga:     "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=75",
  climbing: "https://images.unsplash.com/photo-1564200114-bd3a4a55d17f?auto=format&fit=crop&w=800&q=75",
  spin:     "https://images.unsplash.com/photo-1534258936851-6dfb1a0f1534?auto=format&fit=crop&w=800&q=75",
  pilates:  "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=800&q=75",
  mma:      "https://images.unsplash.com/photo-1549476464-37392f717a28?auto=format&fit=crop&w=800&q=75",
  hiit:     "https://images.unsplash.com/photo-1571019613914-96e4a3f01236?auto=format&fit=crop&w=800&q=75",
  swim:     "https://images.unsplash.com/photo-1530549387789-4c1017abc495?auto=format&fit=crop&w=800&q=75",
};

function openMaps(lat: number, lng: number, name: string) {
  const label = encodeURIComponent(name);
  const url = Platform.OS === "ios"
    ? `maps://?q=${label}&ll=${lat},${lng}`
    : `geo:${lat},${lng}?q=${label}`;
  Linking.openURL(url).catch(() => {
    Linking.openURL(`https://maps.google.com/?q=${lat},${lng}`);
  });
}

export default function VenueDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const { venue, loading, error } = useVenue(id ?? null);
  const { creditsRemaining, isUnlimited, subscription } = useSubscription(user?.id ?? null);
  const { sessions, loading: sessionsLoading } = useVenueSessions(id ?? null);

  const [booking, setBooking] = useState<"idle" | "loading" | "success">("idle");
  const [imgError, setImgError] = useState(false);

  const categoryColor =
    venue ? (CATEGORY_COLORS[venue.category] ?? colors.brand) : colors.brand;
  const categoryEmoji =
    venue ? (VENUE_CATEGORIES.find((c) => c.id === venue.category)?.emoji ?? "🏟️") : "🏟️";
  const categoryLabel =
    venue ? (VENUE_CATEGORIES.find((c) => c.id === venue.category)?.label ?? venue.category) : "";
  const heroImage = venue ? CATEGORY_IMAGES[venue.category] : undefined;
  const isClassVenue = venue ? CLASS_CATEGORIES.has(venue.category) : false;

  const canBook =
    !!subscription &&
    (isUnlimited || creditsRemaining >= (venue?.credits_required ?? 0));

  async function handleBook(sessionId?: string) {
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
            // The server works out the user and the price; the client only says where.
            const { error: rpcError } = await supabase.rpc("book_venue", {
              p_venue_id: venue.id,
            });
            if (rpcError) {
              setBooking("idle");
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
              const msg =
                rpcError.message === "no_active_subscription"
                  ? "You need an active plan to book."
                  : rpcError.message === "insufficient_credits"
                  ? "No check-ins left. Upgrade your plan."
                  : rpcError.message === "already_booked"
                  ? "You already have a booking here. Show your QR code at the front desk."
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
        <TouchableOpacity onPress={() => router.back()} style={styles.backButtonStandalone} activeOpacity={0.75}>
          <ArrowLeft size={20} color={colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.errorWrapper}>
          <AlertCircle size={44} color={colors.error} />
          <Text style={styles.errorTitle}>Venue not found</Text>
          <Text style={styles.errorSubtitle}>{error ?? "This venue may no longer be available."}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => router.back()} activeOpacity={0.75}>
            <Text style={styles.retryButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 48 }}>

        {/* ── Hero with photo ── */}
        <View style={styles.hero}>
          {heroImage && !imgError ? (
            <Image
              source={{ uri: heroImage }}
              style={styles.heroImage}
              resizeMode="cover"
              onError={() => setImgError(true)}
            />
          ) : (
            <View style={[styles.heroFallback, { backgroundColor: `${categoryColor}25` }]}>
              <View style={[styles.heroRing, styles.heroRing1, { borderColor: `${categoryColor}20` }]} />
              <View style={[styles.heroRing, styles.heroRing2, { borderColor: `${categoryColor}10` }]} />
            </View>
          )}

          {/* Dark overlay for legibility */}
          <View style={styles.heroOverlay} />

          {/* Big emoji on top of photo */}
          <Text style={styles.heroEmoji}>{categoryEmoji}</Text>

          {/* Back button */}
          <TouchableOpacity
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.back(); }}
            style={styles.backButton}
            activeOpacity={0.75}
          >
            <ArrowLeft size={20} color="#fff" />
          </TouchableOpacity>

          {/* Category tag */}
          <View style={[styles.heroCategoryTag, { backgroundColor: `${categoryColor}dd` }]}>
            <Text style={styles.heroCategoryText}>{categoryLabel}</Text>
          </View>
        </View>

        {/* ── Content ── */}
        <View style={styles.content}>

          {/* Title */}
          <Text style={styles.venueName}>{venue.name}</Text>

          {/* Location + Maps button */}
          <View style={styles.locationRow}>
            <MapPin size={13} color={colors.textMuted} />
            <Text style={styles.locationText}>{venue.city}, {venue.country}</Text>
            {venue.lat != null && venue.lng != null && (
              <TouchableOpacity
                style={styles.mapsButton}
                onPress={() => openMaps(venue.lat!, venue.lng!, venue.name)}
                activeOpacity={0.8}
              >
                <Navigation size={12} color={colors.brand} />
                <Text style={styles.mapsButtonText}>Open in Maps</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Stats row */}
          <View style={styles.statsRow}>
            {venue.rating != null && (
              <View style={styles.statCard}>
                <Star size={13} color={colors.yellow} fill={colors.yellow} />
                <Text style={styles.statValue}>{venue.rating.toFixed(1)}</Text>
                {venue.rating_count != null && (
                  <Text style={styles.statSub}>{venue.rating_count} reviews</Text>
                )}
              </View>
            )}
            <View style={[styles.statCard, { flex: 1 }]}>
              <Zap size={13} color={colors.brand} />
              <Text style={[styles.statValue, { color: colors.brand }]}>1 check-in</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: "rgba(34,197,94,0.08)", borderColor: "rgba(34,197,94,0.2)" }]}>
              <Shield size={13} color={colors.success} />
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

          {/* ── Sessions section ── */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {isClassVenue ? "Upcoming Classes" : "Access"}
            </Text>

            {isClassVenue ? (
              sessionsLoading ? (
                <ActivityIndicator size="small" color={colors.brand} style={{ marginVertical: 12 }} />
              ) : sessions.length === 0 ? (
                <View style={styles.noSessionsCard}>
                  <Text style={styles.noSessionsText}>No scheduled classes this week</Text>
                </View>
              ) : (
                <View style={styles.sessionsList}>
                  {sessions.map((session, i) => (
                    <TouchableOpacity
                      key={session.id}
                      style={[styles.sessionRow, i < sessions.length - 1 && styles.sessionRowBorder]}
                      onPress={() => canBook ? handleBook(session.id) : router.push("/plans")}
                      activeOpacity={0.75}
                    >
                      {/* Date badge */}
                      <View style={[styles.sessionDateBadge, { backgroundColor: `${categoryColor}20` }]}>
                        <Text style={[styles.sessionDateDay, { color: categoryColor }]}>
                          {session.dateLabel === "Today" || session.dateLabel === "Tomorrow"
                            ? session.dateLabel
                            : session.date.toLocaleDateString("en-US", { weekday: "short" })}
                        </Text>
                        {session.dateLabel !== "Today" && session.dateLabel !== "Tomorrow" && (
                          <Text style={[styles.sessionDateNum, { color: categoryColor }]}>
                            {session.date.getDate()}
                          </Text>
                        )}
                      </View>

                      {/* Class info */}
                      <View style={styles.sessionInfo}>
                        <Text style={styles.sessionName}>{session.class_name}</Text>
                        <View style={styles.sessionMeta}>
                          <Clock size={10} color={colors.textMuted} />
                          <Text style={styles.sessionMetaText}>{session.timeLabel} · {session.duration_minutes} min</Text>
                          {session.instructor && (
                            <>
                              <Text style={styles.sessionMetaDot}>·</Text>
                              <Text style={styles.sessionMetaText}>{session.instructor}</Text>
                            </>
                          )}
                        </View>
                      </View>

                      {/* Spots */}
                      <View style={styles.sessionRight}>
                        <View style={styles.spotsRow}>
                          <Users size={10} color={colors.textMuted} />
                          <Text style={styles.spotsText}>{session.spotsLabel}</Text>
                        </View>
                        <Text style={[styles.bookSessionText, { color: categoryColor }]}>Book →</Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              )
            ) : (
              // Drop-in access card for gyms/pools
              <View style={styles.dropInCard}>
                <Text style={styles.dropInEmoji}>🚪</Text>
                <View style={styles.dropInInfo}>
                  <Text style={styles.dropInTitle}>Drop-in anytime</Text>
                  <Text style={styles.dropInSub}>No reservation needed. Walk in, show your QR.</Text>
                </View>
              </View>
            )}
          </View>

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
              <TouchableOpacity
                style={styles.addressCard}
                onPress={() => venue.lat != null && venue.lng != null && openMaps(venue.lat, venue.lng, venue.name)}
                activeOpacity={0.75}
              >
                <MapPin size={14} color={colors.textMuted} />
                <Text style={styles.addressText}>{venue.address}</Text>
                <Navigation size={14} color={colors.brand} />
              </TouchableOpacity>
            </View>
          )}

          {/* How to check in */}
          <View style={styles.howItWorksCard}>
            {[
              "Walk in and approach the front desk",
              "Open the QR tab and show your code",
              "Staff scans it — you're checked in",
            ].map((step, i) => (
              <View key={i} style={[styles.howRow, i < 2 && styles.howRowBorder]}>
                <View style={[styles.howBadge, { backgroundColor: categoryColor }]}>
                  <Text style={styles.howNumber}>{i + 1}</Text>
                </View>
                <Text style={styles.howText}>{step}</Text>
              </View>
            ))}
          </View>

          {/* Success card */}
          {booking === "success" && (
            <View style={styles.successCard}>
              <CheckCircle size={22} color={colors.success} />
              <View style={styles.successText}>
                <Text style={styles.successTitle}>You're booked!</Text>
                <Text style={styles.successSubtitle}>Head to the QR tab and show your code at the door.</Text>
              </View>
            </View>
          )}

          {/* CTA */}
          {booking === "success" ? (
            <TouchableOpacity style={[styles.ctaButton, { backgroundColor: colors.success }]} onPress={() => router.push("/(tabs)/qr")} activeOpacity={0.8}>
              <Zap size={18} color="#fff" />
              <Text style={styles.ctaButtonText}>View My QR Code</Text>
            </TouchableOpacity>
          ) : booking === "loading" ? (
            <View style={[styles.ctaButton, { opacity: 0.7 }]}>
              <ActivityIndicator size="small" color="#fff" />
              <Text style={styles.ctaButtonText}>Booking…</Text>
            </View>
          ) : !subscription ? (
            <TouchableOpacity style={[styles.ctaButton, styles.ctaButtonSecondary]} onPress={() => router.push("/plans")} activeOpacity={0.8}>
              <Zap size={18} color={colors.textPrimary} />
              <Text style={[styles.ctaButtonText, { color: colors.textPrimary }]}>Get a Plan to Book</Text>
            </TouchableOpacity>
          ) : !canBook ? (
            <TouchableOpacity style={[styles.ctaButton, { backgroundColor: "#92400e" }]} onPress={() => router.push("/plans")} activeOpacity={0.8}>
              <Zap size={18} color="#fff" />
              <Text style={styles.ctaButtonText}>No check-ins left — Upgrade</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.ctaButton} onPress={() => handleBook()} activeOpacity={0.8}>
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
    width: 40, height: 40,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    alignItems: "center", justifyContent: "center",
  },
  errorWrapper: {
    flex: 1, alignItems: "center", justifyContent: "center",
    paddingHorizontal: spacing.xl, gap: spacing.md,
  },
  errorTitle: { color: colors.textPrimary, fontSize: fontSize.lg, fontWeight: "700", textAlign: "center" },
  errorSubtitle: { color: colors.textSecondary, fontSize: fontSize.sm, textAlign: "center" },
  retryButton: {
    marginTop: spacing.sm, backgroundColor: colors.surface,
    paddingHorizontal: spacing.xl, paddingVertical: spacing.md, borderRadius: radius.full,
  },
  retryButtonText: { color: colors.textPrimary, fontSize: fontSize.sm, fontWeight: "600" },

  // ─── Hero ─────────────────────────────────────────────────────────────────
  hero: {
    height: 280, position: "relative",
    alignItems: "center", justifyContent: "center", overflow: "hidden",
  },
  heroImage: {
    ...StyleSheet.absoluteFillObject,
  },
  heroFallback: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center", justifyContent: "center",
  },
  heroRing: {
    position: "absolute", borderWidth: 1, borderRadius: 9999,
  },
  heroRing1: { width: 200, height: 200 },
  heroRing2: { width: 320, height: 320 },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.48)",
  },
  heroEmoji: { fontSize: 72, zIndex: 2 },
  backButton: {
    position: "absolute", top: spacing.md, left: spacing.md,
    width: 40, height: 40, borderRadius: radius.full,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center", justifyContent: "center", zIndex: 10,
  },
  heroCategoryTag: {
    position: "absolute", top: spacing.md, right: spacing.md,
    paddingHorizontal: 12, paddingVertical: 5, borderRadius: radius.full, zIndex: 10,
  },
  heroCategoryText: { color: "#fff", fontSize: fontSize.xs, fontWeight: "700", textTransform: "capitalize" },

  // ─── Content ──────────────────────────────────────────────────────────────
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg },
  venueName: {
    color: colors.textPrimary, fontSize: 26, fontWeight: "800",
    letterSpacing: -0.5, lineHeight: 32, marginBottom: 8,
  },

  // ─── Location + Maps ──────────────────────────────────────────────────────
  locationRow: {
    flexDirection: "row", alignItems: "center", gap: 4,
    marginBottom: spacing.lg, flexWrap: "wrap",
  },
  locationText: { color: colors.textMuted, fontSize: fontSize.sm, flex: 1 },
  mapsButton: {
    flexDirection: "row", alignItems: "center", gap: 4,
    backgroundColor: "rgba(99,102,241,0.12)",
    borderWidth: 1, borderColor: "rgba(99,102,241,0.25)",
    paddingHorizontal: 10, paddingVertical: 5,
    borderRadius: radius.full,
  },
  mapsButtonText: { color: colors.brand, fontSize: fontSize.xs, fontWeight: "700" },

  // ─── Stats ────────────────────────────────────────────────────────────────
  statsRow: { flexDirection: "row", gap: spacing.sm, marginBottom: spacing.lg },
  statCard: {
    flexDirection: "row", alignItems: "center", gap: 5,
    backgroundColor: colors.surface, paddingHorizontal: spacing.md,
    paddingVertical: 10, borderRadius: radius.md,
    borderWidth: 1, borderColor: "rgba(255,255,255,0.05)",
  },
  statValue: { color: colors.textPrimary, fontSize: fontSize.sm, fontWeight: "700" },
  statSub: { color: colors.textMuted, fontSize: fontSize.xs },

  // ─── Sections ─────────────────────────────────────────────────────────────
  section: { marginBottom: spacing.lg },
  sectionTitle: {
    color: colors.textPrimary, fontSize: fontSize.base,
    fontWeight: "700", marginBottom: spacing.sm,
  },
  description: { color: colors.textSecondary, fontSize: fontSize.sm, lineHeight: 22 },

  // ─── Sessions ─────────────────────────────────────────────────────────────
  sessionsList: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg, overflow: "hidden",
    borderWidth: 1, borderColor: "rgba(255,255,255,0.05)",
  },
  sessionRow: {
    flexDirection: "row", alignItems: "center",
    padding: spacing.md, gap: spacing.sm,
  },
  sessionRowBorder: {
    borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.05)",
  },
  sessionDateBadge: {
    width: 44, height: 44, borderRadius: radius.md,
    alignItems: "center", justifyContent: "center",
  },
  sessionDateDay: {
    fontSize: 10, fontWeight: "800", textTransform: "uppercase", letterSpacing: 0.5,
  },
  sessionDateNum: {
    fontSize: fontSize.lg, fontWeight: "800", lineHeight: 20,
  },
  sessionInfo: { flex: 1 },
  sessionName: {
    color: colors.textPrimary, fontSize: fontSize.sm,
    fontWeight: "700", marginBottom: 3,
  },
  sessionMeta: { flexDirection: "row", alignItems: "center", gap: 3 },
  sessionMetaText: { color: colors.textMuted, fontSize: 10 },
  sessionMetaDot: { color: colors.textMuted, fontSize: 10 },
  sessionRight: { alignItems: "flex-end", gap: 4 },
  spotsRow: { flexDirection: "row", alignItems: "center", gap: 3 },
  spotsText: { color: colors.textMuted, fontSize: 10 },
  bookSessionText: { fontSize: 11, fontWeight: "800" },
  noSessionsCard: {
    backgroundColor: colors.surface, borderRadius: radius.md,
    padding: spacing.md, alignItems: "center",
    borderWidth: 1, borderColor: "rgba(255,255,255,0.05)",
  },
  noSessionsText: { color: colors.textMuted, fontSize: fontSize.sm },

  // ─── Drop-in card ─────────────────────────────────────────────────────────
  dropInCard: {
    flexDirection: "row", alignItems: "center", gap: spacing.md,
    backgroundColor: colors.surface, borderRadius: radius.lg,
    padding: spacing.md, borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
  },
  dropInEmoji: { fontSize: 32 },
  dropInInfo: { flex: 1 },
  dropInTitle: { color: colors.textPrimary, fontSize: fontSize.base, fontWeight: "700", marginBottom: 2 },
  dropInSub: { color: colors.textSecondary, fontSize: fontSize.sm, lineHeight: 18 },

  // ─── Amenity chips ────────────────────────────────────────────────────────
  chipsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1, borderColor: "rgba(255,255,255,0.08)",
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.full,
  },
  chipText: { color: colors.textSecondary, fontSize: fontSize.xs, fontWeight: "500" },

  // ─── Address ──────────────────────────────────────────────────────────────
  addressCard: {
    flexDirection: "row", alignItems: "center", gap: 8,
    backgroundColor: colors.surface, borderRadius: radius.md,
    padding: spacing.md, borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
  },
  addressText: {
    color: colors.textSecondary, fontSize: fontSize.sm,
    lineHeight: 20, flex: 1,
  },

  // ─── How it works ─────────────────────────────────────────────────────────
  howItWorksCard: {
    backgroundColor: colors.surface, borderRadius: radius.lg,
    borderWidth: 1, borderColor: "rgba(255,255,255,0.05)",
    marginBottom: spacing.lg, overflow: "hidden",
  },
  howRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: spacing.md },
  howRowBorder: { borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.05)" },
  howBadge: {
    width: 24, height: 24, borderRadius: radius.full,
    alignItems: "center", justifyContent: "center",
  },
  howNumber: { color: "#fff", fontSize: fontSize.xs, fontWeight: "800" },
  howText: { color: colors.textSecondary, fontSize: fontSize.sm, flex: 1 },

  // ─── Success ──────────────────────────────────────────────────────────────
  successCard: {
    flexDirection: "row", alignItems: "flex-start", gap: spacing.sm,
    backgroundColor: "rgba(34,197,94,0.1)", borderWidth: 1,
    borderColor: "rgba(34,197,94,0.3)", borderRadius: radius.lg,
    padding: spacing.md, marginBottom: spacing.md,
  },
  successText: { flex: 1 },
  successTitle: { color: colors.success, fontSize: fontSize.base, fontWeight: "700", marginBottom: 2 },
  successSubtitle: { color: colors.textSecondary, fontSize: fontSize.sm, lineHeight: 18 },

  // ─── CTA ──────────────────────────────────────────────────────────────────
  ctaButton: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 8, backgroundColor: colors.brand,
    paddingVertical: 18, borderRadius: radius.lg, marginTop: spacing.sm, ...shadows.md,
  },
  ctaButtonSecondary: {
    backgroundColor: colors.surface,
    borderWidth: 1.5, borderColor: colors.brand,
  },
  ctaButtonText: {
    color: "#fff", fontSize: fontSize.base,
    fontWeight: "700", letterSpacing: 0.2,
  },
});
