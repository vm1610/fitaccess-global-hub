import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState } from "react";
import { useRouter } from "expo-router";
import { Search, Globe } from "lucide-react-native";
import { useVenues } from "../../hooks/useVenues";
import { VenueCard } from "../../components/VenueCard";
import { LoadingScreen } from "../../components/ui/LoadingScreen";
import { EmptyState } from "../../components/ui/EmptyState";
import type { Venue } from "../../lib/database.types";
import { colors, spacing, radius, fontSize } from "../../theme";

/**
 * Browse/Studios tab — displays the full venue catalogue in a flat list.
 * Supports global text search across name, city, and discipline.
 */
export default function BrowseScreen() {
  const router = useRouter();
  const [search, setSearch] = useState("");

  const { venues, loading } = useVenues({
    search: search.length >= 2 ? search : undefined,
    limit: 100,
  });

  function handleVenuePress(venue: Venue) {
    router.push(`/venue/${venue.id}`);
  }

  if (loading && venues.length === 0) return <LoadingScreen />;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.locationRow}>
          <Globe size={14} color="#6366f1" />
          <Text style={styles.locationText}>
            {venues.length} venues worldwide
          </Text>
        </View>
        <Text style={styles.screenTitle}>Browse All</Text>
      </View>

      {/* Search */}
      <View style={styles.searchWrapper}>
        <View style={styles.searchBar}>
          <Search size={17} color="#64748b" />
          <TextInput
            style={styles.searchInput}
            placeholder="City, venue name, or activity..."
            placeholderTextColor="#64748b"
            value={search}
            onChangeText={setSearch}
            returnKeyType="search"
          />
        </View>
      </View>

      {venues.length === 0 ? (
        <EmptyState
          emoji="🌍"
          title="No venues found"
          subtitle="Try searching by city or discipline"
        />
      ) : (
        <FlatList
          data={venues}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingBottom: 24,
            gap: 10,
          }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <VenueCard
              venue={item}
              onPress={handleVenuePress}
              variant="compact"
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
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
  screenTitle: {
    color: colors.textPrimary,
    fontSize: fontSize.xl,
    fontWeight: "700",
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
});
