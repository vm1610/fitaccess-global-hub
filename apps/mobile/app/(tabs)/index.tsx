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
import { VenueCard } from "../../components/VenueCard";
import { LoadingScreen } from "../../components/ui/LoadingScreen";
import { EmptyState } from "../../components/ui/EmptyState";
import { VENUE_CATEGORIES } from "../../constants";
import type { VenueCategoryId } from "../../constants";
import type { Venue } from "../../lib/database.types";
import { colors, spacing, radius, fontSize } from "../../theme";

/**
 * Explore tab — the primary discovery screen.
 * Supports category filtering and debounced text search via useVenues.
 */
export default function ExploreScreen() {
  const router = useRouter();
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

  if (loading && venues.length === 0) return <LoadingScreen />;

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
            <MapPin size={14} color="#6366f1" />
            <Text style={styles.locationText}>
              {cityName}
            </Text>
          </View>
          <View style={styles.titleRow}>
            <Text style={styles.screenTitle}>Explore</Text>
            <View style={styles.venuePill}>
              <Flame size={13} color="#f97316" />
              <Text style={styles.venueCount}>
                {venues.length} venues
              </Text>
            </View>
          </View>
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

        {/* Category filter */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoryScroll}
          contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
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
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: 12,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.xs,
  },
  locationText: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    marginLeft: 4,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  screenTitle: {
    color: colors.textPrimary,
    fontSize: fontSize.xl,
    fontWeight: "700",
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
  searchWrapper: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  searchBar: {
    backgroundColor: colors.surface,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
  },
  searchInput: {
    flex: 1,
    color: colors.textPrimary,
    paddingVertical: 14,
    marginLeft: 12,
    fontSize: fontSize.sm,
  },
  categoryScroll: {
    marginBottom: spacing.lg,
  },
  categoryPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    flexDirection: "row",
    alignItems: "center",
  },
  categoryPillActive: {
    backgroundColor: colors.brand,
  },
  categoryPillInactive: {
    backgroundColor: colors.surface,
  },
  categoryEmoji: {
    fontSize: fontSize.sm,
    marginRight: 4,
  },
  categoryLabel: {
    fontSize: fontSize.sm,
    fontWeight: "500",
  },
  categoryLabelActive: {
    color: colors.textPrimary,
  },
  categoryLabelInactive: {
    color: colors.textSecondary,
  },
  venueList: {
    paddingHorizontal: spacing.lg,
    gap: 12,
  },
});
