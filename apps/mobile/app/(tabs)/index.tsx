import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState, useEffect } from "react";
import { useRouter } from "expo-router";
import * as Location from "expo-location";
import { MapPin, Search, Flame } from "lucide-react-native";
import { useVenues } from "../../hooks/useVenues";
import { useSubscription } from "../../hooks/useSubscription";
import { useAuth } from "../../hooks/useAuth";
import { VenueCard } from "../../components/VenueCard";
import { EmptyState } from "../../components/ui/EmptyState";
import { VENUE_CATEGORIES } from "../../constants";
import type { VenueCategoryId } from "../../constants";
import type { Venue } from "../../lib/database.types";
import { colors, spacing, radius, fontSize } from "../../theme";

function SkeletonCard() {
  return (
    <View style={{ backgroundColor: colors.surface, borderRadius: 20, height: 240, marginBottom: 12 }} />
  );
}

/**
 * Explore tab — the primary discovery screen.
 * Supports category filtering and debounced text search via useVenues.
 */
export default function ExploreScreen() {
  const router = useRouter();
  const { user } = useAuth();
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

  if (loading && venues.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView
          style={styles.scroll}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 24 }}
        >
          <View style={styles.header}>
            <View style={styles.locationRow}>
              <MapPin size={13} color={colors.brand} />
              <Text style={styles.locationText}>{cityName}</Text>
            </View>
            <View style={styles.titleRow}>
              <Text style={styles.screenTitle}>Explore</Text>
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
        contentContainerStyle={{ paddingBottom: 24 }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.locationRow}>
            <MapPin size={13} color={colors.brand} />
            <Text style={styles.locationText}>{cityName}</Text>
          </View>
          <View style={styles.titleRow}>
            <Text style={styles.screenTitle}>Explore</Text>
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
            <Text style={styles.upgradeBannerText}>
              ✨ Get full access — plans from $19/mo
            </Text>
          </TouchableOpacity>
        )}

        {/* Featured horizontal scroll */}
        {featuredVenues.length > 0 && (
          <View style={styles.featuredSection}>
            <Text style={styles.sectionTitle}>Featured</Text>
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
                          {venue.credits_required} cr
                        </Text>
                      </View>
                    </View>
                    <View style={styles.featuredBody}>
                      <Text style={styles.featuredName} numberOfLines={1}>
                        {venue.name}
                      </Text>
                      <Text style={styles.featuredMeta} numberOfLines={1}>
                        {venue.city}
                      </Text>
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

  // ─── Header ────────────────────────────────────────────────────────────
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: 12,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  locationText: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    marginLeft: 4,
    fontWeight: "500",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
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
    backgroundColor: "rgba(99,102,241,0.15)",
    borderWidth: 1,
    borderColor: "rgba(99,102,241,0.3)",
    borderRadius: radius.md,
    paddingVertical: 12,
    paddingHorizontal: spacing.md,
    alignItems: "center",
  },
  upgradeBannerText: {
    color: colors.brand,
    fontSize: fontSize.sm,
    fontWeight: "600",
  },

  // ─── Featured section ──────────────────────────────────────────────────
  featuredSection: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: fontSize.lg,
    fontWeight: "700",
    marginBottom: 12,
    paddingHorizontal: spacing.lg,
    letterSpacing: -0.3,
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
});
