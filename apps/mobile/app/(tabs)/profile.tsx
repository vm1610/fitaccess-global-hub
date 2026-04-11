import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { User, CreditCard, LogOut, ChevronRight } from "lucide-react-native";
import { supabase } from "../../lib/supabase";
import { useAuth } from "../../hooks/useAuth";
import { useSubscription } from "../../hooks/useSubscription";
import { useBookings } from "../../hooks/useBookings";
import { LoadingScreen } from "../../components/ui/LoadingScreen";
import { PlanBadge } from "../../components/ui/PlanBadge";
import { VENUE_CATEGORIES, BOOKING_STATUS } from "../../constants";
import { colors, spacing, radius, fontSize } from "../../theme";

/**
 * Profile tab — shows user identity, active plan via useSubscription,
 * discipline passport and recent booking history via useBookings.
 */
export default function ProfileScreen() {
  const router = useRouter();
  const { user, profile, loading } = useAuth();
  const { planName, creditsRemaining, isUnlimited, subscription } =
    useSubscription(user?.id ?? null);
  const { bookings } = useBookings(user?.id ?? null);

  if (loading) return <LoadingScreen />;

  const displayName =
    profile?.full_name ?? user?.email?.split("@")[0] ?? "Athlete";

  // Derive discipline set from booking history
  const disciplinesTrainedIds = [
    ...new Set(
      bookings
        .filter((b) => b.status === BOOKING_STATUS.CHECKED_IN && b.venue)
        .map((b) => b.venue!.category)
    ),
  ];

  function handleSignOut() {
    Alert.alert("Sign out", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign out",
        style: "destructive",
        onPress: () => supabase.auth.signOut(),
      },
    ]);
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}
      >
        <View style={styles.pageHeader}>
          <Text style={styles.pageTitle}>Profile</Text>
        </View>

        {/* User card */}
        <View style={styles.userCard}>
          <View style={styles.userCardTop}>
            <View style={styles.avatarCircle}>
              <User size={30} color="white" />
            </View>
            <View style={styles.userInfo}>
              <Text style={styles.displayName}>{displayName}</Text>
              <Text style={styles.userEmail}>{user?.email}</Text>
            </View>
          </View>

          <PlanBadge
            planName={planName}
            creditsRemaining={creditsRemaining}
            isUnlimited={isUnlimited}
            creditsPerMonth={subscription?.plan?.credits_per_month}
          />

          {/* Stats row */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{disciplinesTrainedIds.length}</Text>
              <Text style={styles.statLabel}>Disciplines</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{bookings.length}</Text>
              <Text style={styles.statLabel}>Check-ins</Text>
            </View>
          </View>
        </View>

        {/* Discipline passport */}
        {disciplinesTrainedIds.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Disciplines this month</Text>
            <View style={styles.disciplineGrid}>
              {disciplinesTrainedIds.map((catId) => {
                const cat = VENUE_CATEGORIES.find((c) => c.id === catId);
                if (!cat) return null;
                return (
                  <View key={catId} style={styles.disciplineItem}>
                    <Text style={styles.disciplineEmoji}>{cat.emoji}</Text>
                    <Text style={styles.disciplineLabel}>{cat.label}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* Recent activity */}
        {bookings.length === 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Recent activity</Text>
            <View style={styles.emptyActivity}>
              <Text style={styles.emptyActivityText}>
                Start checking in to see your history here 💪
              </Text>
            </View>
          </View>
        )}
        {bookings.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Recent activity</Text>
            <View style={styles.activityList}>
              {bookings.slice(0, 5).map((booking, index) => {
                const cat = VENUE_CATEGORIES.find(
                  (c) => c.id === booking.venue?.category
                );
                return (
                  <View
                    key={booking.id}
                    style={[
                      styles.activityRow,
                      index < Math.min(bookings.length, 5) - 1
                        ? styles.activityRowBorder
                        : null,
                    ]}
                  >
                    <View style={styles.activityIcon}>
                      <Text style={styles.activityEmoji}>{cat?.emoji ?? "🏟️"}</Text>
                    </View>
                    <View style={styles.activityInfo}>
                      <Text style={styles.activityVenue} numberOfLines={1}>
                        {booking.venue?.name ?? "Unknown venue"}
                      </Text>
                      <Text style={styles.activityDate}>
                        {booking.booked_at
                          ? new Date(booking.booked_at).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                            })
                          : "—"}
                      </Text>
                    </View>
                    <Text style={styles.activityCredits}>
                      {booking.credits_used > 0 ? "1 check-in" : "∞"}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* Account actions */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Account</Text>
          <View style={styles.activityList}>
            <TouchableOpacity
              style={[styles.accountRow, styles.accountRowBorder]}
              activeOpacity={0.75}
              onPress={() => router.push("/plans")}
            >
              <CreditCard size={18} color="#94a3b8" />
              <Text style={styles.accountRowText}>Manage Plan</Text>
              <ChevronRight size={16} color="#475569" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.accountRow}
              onPress={handleSignOut}
              activeOpacity={0.75}
            >
              <LogOut size={18} color={colors.error} />
              <Text style={styles.signOutText}>Sign Out</Text>
            </TouchableOpacity>
          </View>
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

  // ─── Page header ─────────────────────────────────────────────────────
  pageHeader: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: 20,
  },
  pageTitle: {
    color: colors.textPrimary,
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.5,
  },

  // ─── User card ───────────────────────────────────────────────────────
  userCard: {
    marginHorizontal: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  userCardTop: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  avatarCircle: {
    width: 72,
    height: 72,
    backgroundColor: colors.brand,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.md,
    shadowColor: colors.brand,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 8,
  },
  userInfo: {
    flex: 1,
  },
  displayName: {
    color: colors.textPrimary,
    fontWeight: "700",
    fontSize: fontSize.lg,
    marginBottom: 2,
  },
  userEmail: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
  },

  // ─── Stats row ───────────────────────────────────────────────────────
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statValue: {
    color: colors.textPrimary,
    fontSize: fontSize.xl,
    fontWeight: "800",
    letterSpacing: -0.3,
    marginBottom: 2,
  },
  statLabel: {
    color: colors.textSecondary,
    fontSize: fontSize.xs,
    fontWeight: "500",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: colors.border,
  },

  // ─── Section labels ──────────────────────────────────────────────────
  section: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  sectionLabel: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 1.8,
    marginBottom: 12,
    marginLeft: 4,
  },

  // ─── Discipline grid ─────────────────────────────────────────────────
  disciplineGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  disciplineItem: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: 12,
    alignItems: "center",
    minWidth: 70,
    borderWidth: 1,
    borderColor: colors.border,
  },
  disciplineEmoji: {
    fontSize: fontSize.xl,
    marginBottom: spacing.xs,
  },
  disciplineLabel: {
    color: colors.textSecondary,
    fontSize: fontSize.xs,
    textTransform: "capitalize",
  },

  // ─── Activity list ───────────────────────────────────────────────────
  activityList: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.border,
  },
  activityRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.md,
  },
  activityRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "#334155",
  },
  activityIcon: {
    width: 36,
    height: 36,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  activityEmoji: {
    fontSize: fontSize.lg,
  },
  activityInfo: {
    flex: 1,
  },
  activityVenue: {
    color: colors.textPrimary,
    fontSize: fontSize.sm,
    fontWeight: "500",
  },
  activityDate: {
    color: colors.textSecondary,
    fontSize: fontSize.xs,
  },
  activityCredits: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
  },

  // ─── Empty activity ──────────────────────────────────────────────────
  emptyActivity: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  emptyActivityText: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    textAlign: "center",
    lineHeight: 20,
  },

  // ─── Account actions ─────────────────────────────────────────────────
  accountRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.md,
  },
  accountRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "#334155",
  },
  accountRowText: {
    color: colors.textPrimary,
    fontSize: fontSize.sm,
    marginLeft: 12,
    flex: 1,
  },
  signOutText: {
    color: colors.error,
    fontSize: fontSize.sm,
    marginLeft: 12,
  },
});
