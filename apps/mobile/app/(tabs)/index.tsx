import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "expo-router";
import * as Location from "expo-location";
import { MapPin, Search, Flame, ChevronRight } from "lucide-react-native";
import { useVenues } from "../../hooks/useVenues";
import { useSubscription } from "../../hooks/useSubscription";
import { useAuth } from "../../hooks/useAuth";
import { VenueCard } from "../../components/VenueCard";
import { EmptyState } from "../../components/ui/EmptyState";
import { VENUE_CATEGORIES } from "../../constants";
import type { VenueCategoryId } from "../../constants";
import type { Venue } from "../../lib/database.types";
import { colors, spacing, radius, fontSize, shadows } from "../../theme";
import { distanceKm, formatDistance } from "../../hooks/useVenueSessions";

// ─── Greeting helper ────────────────────────────────────────────────────────

function getGreeting(firstName: string | null | undefined): string {
  const hour = new Date().getHours();
  const name = firstName ? `, ${firstName}` : "";
  if (hour >= 5 && hour < 12) return `Good morning${name}`;
  if (hour >= 12 && hour < 18) return `Good afternoon${name}`;
  return `Good evening${name}`;
}

// ─── Skeleton card ──────────────────────────────────────────────────────────

function SkeletonCard() {
  const shimmer = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(shimmer, {
          toValue: 0,
          duration: 900,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [shimmer]);

  const opacity = shimmer.interpolate({
    inputRange: [0, 1],
    outputRange: [0.4, 0.75],
  });

  return (
    <Animated.View style={[styles.skeletonCard, { opacity }]} />
  );
}

/**
 * Explore tab — the primary discovery screen.
 * Supports category filtering and debounced text search via useVenues.
 */
export default function ExploreScreen() {
  const router = useRouter();
  const { user, profile } = useAuth();
  const { subscription, loading: subLoading } = useSubscription(
    user?.id ?? null
  );
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<VenueCategoryId>("all");
  const [cityName, setCityName] = useState("Detecting location...");
  const [userLat, setUserLat] = useState<number | undefined>(undefined);
  const [userLng, setUserLng] = useState<number | undefined>(undefined);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") { setCityName("Location off"); return; }
      const loc = await Location.getCurrentPositionAsync({});
      setUserLat(loc.coords.latitude);
      setUserLng(loc.coords.longitude);
      const [place] = await Location.reverseGeocodeAsync(loc.coords);
      if (place) setCityName(`${place.city ?? place.region}, ${place.country}`);
    })();
  }, []);

  const { venues, loading } = useVenues({
    category: activeCategory,
    search: search.length >= 2 ? search : undefined,
    lat: userLat,
    lng: userLng,
  });

  function handleVenuePress(venue: Venue) {
    router.push(`/venue/${venue.id}`);
  }

  const featuredVenues = venues.slice(0, 3);

  const firstName = (profile as { first_name?: string } | null)?.first_name ?? null;
  const greeting = getGreeting(firstName);

  if (loading && venues.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView
          style={styles.scroll}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.header}>
            <View style={styles.locationRow}>
              <MapPin size={13} color={colors.brand} />
              <Text style={styles.locationText}>{cityName}</Text>
            </View>
            <View style={styles.titleRow}>
              <View>
                <Text style={styles.greeting}>{greeting}</Text>
                <Text style={styles.screenTitle}>Explore</Text>
              </View>
            </View>
            <Text style={styles.screenSubtitle}>
              Discover gyms and studios near you
            </Text>
          </View>
          <View style={styles.venueList}>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.locationRow}>
            <MapPin size={13} color={colors.brand} />
            <Text style={styles.locationText}>{cityName}</Text>
          </View>
          <View style={styles.titleRow}>
            <View>
              <Text style={styles.greeting}>{greeting}</Text>
              <Text style={styles.screenTitle}>Explore</Text>
            </View>
            <View style={styles.venuePill}>
              <Flame size={13} color="#f97316" />
              <Text style={styles.venueCount}>{venues.length} venues</Text>
            </View>
          </View>
          <Text style={styles.screenSubtitle}>
            Discover gyms and studios near you
          </Text>
        </View>

        {/* Search */}
        <View style={styles.searchWrapper}>
          <View style={styles.searchBar}>
            <Search size={17} color="#64748b" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search gyms, studios, pools..."
              placeholderTextColor="#64748b"
              value={search}
              onChangeText={setSearch}
              returnKeyType="search"
            />
          </View>
        </View>

        {/* Upgrade banner — only for users without a subscription */}
        {!subscription && !subLoading && (
          <TouchableOpacity
            onPress={() => router.push("/plans")}
            style={styles.upgradeBanner}
            activeOpacity={0.8}
          >
            <View style={styles.upgradeBannerInner}>
              <View style={styles.upgradeBannerLeft}>
                <Text style={styles.upgradeBannerLabel}>UPGRADE</Text>
                <Text style={styles.upgradeBannerTitle}>
                  Get full access — from $12.99/mo
                </Text>
                <Text style={styles.upgradeBannerSub}>
                  Gyms, pools, climbing walls & more
                </Text>
              </View>
              <View style={styles.upgradeBannerArrow}>
                <ChevronRight size={20} color={colors.textPrimary} />
              </View>
            </View>
          </TouchableOpacity>
        )}

        {/* Featured horizontal scroll */}
        {featuredVenues.length > 0 && (
          <View style={styles.featuredSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Featured</Text>
              <TouchableOpacity
                onPress={() => setActiveCategory("all")}
                activeOpacity={0.7}
                style={styles.viewAllBtn}
              >
                <Text style={styles.viewAllText}>View all</Text>
                <ChevronRight size={14} color={colors.brand} />
              </TouchableOpacity>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.featuredScrollContent}
            >
              {featuredVenues.map((venue) => {
                const emoji =
                  VENUE_CATEGORIES.find((c) => c.id === venue.category)?.emoji ?? "🏟️";
                return (
                  <TouchableOpacity
                    key={venue.id}
                    style={styles.featuredCard}
                    onPress={() => handleVenuePress(venue)}
                    activeOpacity={0.8}
                  >
                    <View style={styles.featuredImageArea}>
                      <Text style={styles.featuredEmoji}>{emoji}</Text>
                      <View style={styles.featuredGradient} />
                      <View style={styles.featuredCreditBadge}>
                        <Text style={styles.featuredCreditText}>
                          1 check-in
                        </Text>
                      </View>
                    </View>
                    <View style={styles.featuredBody}>
                      <Text style={styles.featuredName} numberOfLines={1}>
                        {venue.name}
                      </Text>
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                        <Text style={styles.featuredMeta} numberOfLines={1}>
                          {venue.city}
                        </Text>
                        {userLat != null && userLng != null && venue.lat != null && venue.lng != null && (
                          <Text style={{ color: colors.brand, fontSize: 10, fontWeight: "700" }}>
                            {formatDistance(distanceKm(userLat, userLng, venue.lat, venue.lng))}
                          </Text>
                        )}
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        )}

        {/* Category filter */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoryScroll}
          contentContainerStyle={styles.categoryScrollContent}
        >
          {VENUE_CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              onPress={() => setActiveCategory(cat.id)}
              style={[
                styles.categoryPill,
                activeCategory === cat.id
                  ? styles.categoryPillActive
                  : styles.categoryPillInactive,
              ]}
              activeOpacity={0.75}
            >
              <Text style={styles.categoryEmoji}>{cat.emoji}</Text>
              <Text
                style={[
                  styles.categoryLabel,
                  activeCategory === cat.id
                    ? styles.categoryLabelActive
                    : styles.categoryLabelInactive,
                ]}
              >
                {cat.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Venue list */}
        {venues.length === 0 ? (
          <EmptyState
            emoji="🔍"
            title="No venues found"
            subtitle="Try a different category or search term"
          />
        ) : (
          <View style={styles.venueList}>
            {venues.map((venue) => (
              <VenueCard
                key={venue.id}
                venue={venue}
                onPress={handleVenuePress}
                variant="full"
                userLat={userLat}
                userLng={userLng}
              />
            ))}
          </View>
        )}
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
  scrollContent: {
    paddingBottom: 24,
  },

  // ─── Header ────────────────────────────────────────────────────────────
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: 12,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  locationText: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    marginLeft: 4,
    fontWeight: "500",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  greeting: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    fontWeight: "500",
    marginBottom: 2,
  },
  screenTitle: {
    color: colors.textPrimary,
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  screenSubtitle: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
  },
  venuePill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.full,
    marginBottom: 4,
  },
  venueCount: {
    color: "#fb923c",
    fontSize: fontSize.xs,
    fontWeight: "600",
    marginLeft: 4,
  },

  // ─── Search ────────────────────────────────────────────────────────────
  searchWrapper: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    marginTop: spacing.sm,
  },
  searchBar: {
    backgroundColor: colors.surface,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchInput: {
    flex: 1,
    color: colors.textPrimary,
    paddingVertical: 14,
    marginLeft: 12,
    fontSize: fontSize.sm,
  },

  // ─── Upgrade banner ───────────────────────────────────────────────────
  upgradeBanner: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    backgroundColor: "rgba(99, 102, 241, 0.18)",
    borderWidth: 1,
    borderColor: "rgba(99, 102, 241, 0.45)",
    borderRadius: radius.lg,
    overflow: "hidden",
    ...shadows.sm,
  },
  upgradeBannerInner: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: spacing.md,
  },
  upgradeBannerLeft: {
    flex: 1,
  },
  upgradeBannerLabel: {
    color: colors.brand,
    fontSize: fontSize.xs,
    fontWeight: "800",
    letterSpacing: 1,
    marginBottom: 4,
  },
  upgradeBannerTitle: {
    color: colors.textPrimary,
    fontSize: fontSize.base,
    fontWeight: "700",
    marginBottom: 2,
  },
  upgradeBannerSub: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
  },
  upgradeBannerArrow: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    backgroundColor: "rgba(99, 102, 241, 0.3)",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: spacing.md,
  },

  // ─── Featured section ──────────────────────────────────────────────────
  featuredSection: {
    marginBottom: spacing.lg,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    marginBottom: 12,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: fontSize.lg,
    fontWeight: "700",
    letterSpacing: -0.3,
  },
  viewAllBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  viewAllText: {
    color: colors.brand,
    fontSize: fontSize.sm,
    fontWeight: "600",
  },
  featuredScrollContent: {
    paddingHorizontal: spacing.lg,
    gap: 12,
  },
  featuredCard: {
    width: 180,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    overflow: "hidden",
  },
  featuredImageArea: {
    height: 160,
    backgroundColor: "#1e3a5f",
    alignItems: "center",
    justifyContent: "center",
  },
  featuredEmoji: {
    fontSize: 42,
    zIndex: 1,
  },
  featuredGradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 60,
    backgroundColor: colors.surface,
    opacity: 0.5,
  },
  featuredCreditBadge: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "rgba(15, 23, 42, 0.8)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: "rgba(99, 102, 241, 0.4)",
  },
  featuredCreditText: {
    color: "#a5b4fc",
    fontSize: fontSize.xs,
    fontWeight: "700",
  },
  featuredBody: {
    padding: 10,
  },
  featuredName: {
    color: colors.textPrimary,
    fontWeight: "700",
    fontSize: fontSize.sm,
    marginBottom: 2,
  },
  featuredMeta: {
    color: colors.textSecondary,
    fontSize: fontSize.xs,
  },

  // ─── Category filter ──────────────────────────────────────────────────
  categoryScroll: {
    marginBottom: spacing.lg,
  },
  categoryScrollContent: {
    paddingHorizontal: spacing.lg,
    gap: 8,
  },
  categoryPill: {
    paddingHorizontal: spacing.md,
    height: 44,
    borderRadius: radius.full,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  categoryPillActive: {
    backgroundColor: colors.brand,
  },
  categoryPillInactive: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  categoryEmoji: {
    fontSize: fontSize.sm,
  },
  categoryLabel: {
    fontSize: fontSize.sm,
    fontWeight: "600",
  },
  categoryLabelActive: {
    color: colors.textPrimary,
  },
  categoryLabelInactive: {
    color: colors.textSecondary,
  },

  // ─── Venue list ──────────────────────────────────────────────────────
  venueList: {
    paddingHorizontal: spacing.lg,
    gap: 14,
  },

  // ─── Skeleton ────────────────────────────────────────────────────────
  skeletonCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    height: 240,
    marginBottom: 12,
  },
});
