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
import { CreditCard, LogOut, ChevronRight, Calendar } from "lucide-react-native";
import { supabase } from "../../lib/supabase";
import { useAuth } from "../../hooks/useAuth";
import { useSubscription } from "../../hooks/useSubscription";
import { useBookings } from "../../hooks/useBookings";
import { LoadingScreen } from "../../components/ui/LoadingScreen";
import { PlanBadge } from "../../components/ui/PlanBadge";
import { VENUE_CATEGORIES, BOOKING_STATUS } from "../../constants";
import { CATEGORY_COLORS } from "../../constants";
import { colors, spacing, radius, fontSize } from "../../theme";

/** Derives a stable indigo-family color from a name string. */
function avatarColor(name: string): string {
  const palette = [
    "#6366f1", "#8b5cf6", "#ec4899", "#06b6d4",
    "#f97316", "#22c55e", "#3b82f6", "#a78bfa",
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return palette[Math.abs(hash) % palette.length];
}

/** Returns up to 2 initials from a display name. */
function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const STATUS_META: Record<string, { label: string; color: string }> = {
  confirmed:   { label: "Booked",    color: colors.brand },
  checked_in:  { label: "Visited",   color: colors.success },
  cancelled:   { label: "Cancelled", color: colors.textMuted },
};

export default function ProfileScreen() {
  const router = useRouter();
  const { user, profile, loading } = useAuth();
  const { planName, creditsRemaining, isUnlimited, subscription } =
    useSubscription(user?.id ?? null);
  const { bookings } = useBookings(user?.id ?? null);

  if (loading) return <LoadingScreen />;

  const displayName =
    (profile as { full_name?: string } | null)?.full_name ??
    user?.email?.split("@")[0] ??
    "Athlete";

  const bgColor = avatarColor(displayName);
  const initStr = initials(displayName);

  // Member since
  const memberSince = user?.created_at
    ? new Date(user.created_at).toLocaleDateString("en-US", { month: "long", year: "numeric" })
    : null;

  // Stats
  const checkedIn = bookings.filter((b) => b.status === BOOKING_STATUS.CHECKED_IN);
  const disciplinesSet = [...new Set(checkedIn.map((b) => b.venue?.category).filter(Boolean))];
  const citiesSet = [...new Set(checkedIn.map((b) => b.venue?.city).filter(Boolean))];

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
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        <View style={styles.pageHeader}>
          <Text style={styles.pageTitle}>Profile</Text>
        </View>

        {/* ── User card ── */}
        <View style={styles.userCard}>
          <View style={styles.userCardTop}>
            {/* Initials avatar */}
            <View style={[styles.avatarCircle, { backgroundColor: bgColor, shadowColor: bgColor }]}>
              <Text style={styles.avatarInitials}>{initStr}</Text>
            </View>
            <View style={styles.userInfo}>
              <Text style={styles.displayName}>{displayName}</Text>
              <Text style={styles.userEmail} numberOfLines={1}>{user?.email}</Text>
              {memberSince && (
                <View style={styles.memberSinceRow}>
                  <Calendar size={10} color={colors.textMuted} />
                  <Text style={styles.memberSinceText}>Member since {memberSince}</Text>
                </View>
              )}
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
              <Text style={styles.statValue}>{checkedIn.length}</Text>
              <Text style={styles.statLabel}>Check-ins</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{disciplinesSet.length}</Text>
              <Text style={styles.statLabel}>Disciplines</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{citiesSet.length}</Text>
              <Text style={styles.statLabel}>Cities</Text>
            </View>
          </View>
        </View>

        {/* ── Discipline passport ── */}
        {disciplinesSet.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Disciplines unlocked</Text>
            <View style={styles.disciplineGrid}>
              {disciplinesSet.map((catId) => {
                const cat = VENUE_CATEGORIES.find((c) => c.id === catId);
                const catColor =
                  CATEGORY_COLORS[catId as keyof typeof CATEGORY_COLORS] ?? colors.brand;
                if (!cat) return null;
                return (
                  <View key={catId} style={[styles.disciplineItem, { borderColor: `${catColor}40` }]}>
                    <View style={[styles.disciplineIconBg, { backgroundColor: `${catColor}18` }]}>
                      <Text style={styles.disciplineEmoji}>{cat.emoji}</Text>
                    </View>
                    <Text style={[styles.disciplineLabel, { color: catColor }]}>{cat.label}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* ── Recent activity ── */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Recent activity</Text>
          {bookings.length === 0 ? (
            <View style={styles.emptyActivity}>
              <Text style={styles.emptyActivityEmoji}>🏋️</Text>
              <Text style={styles.emptyActivityTitle}>No check-ins yet</Text>
              <Text style={styles.emptyActivitySub}>
                Book a venue and show your QR to get started
              </Text>
            </View>
          ) : (
            <View style={styles.activityList}>
              {bookings.slice(0, 6).map((booking, index) => {
                const cat = VENUE_CATEGORIES.find(
                  (c) => c.id === booking.venue?.category
                );
                const statusMeta =
                  STATUS_META[booking.status] ?? { label: booking.status, color: colors.textMuted };
                return (
                  <View
                    key={booking.id}
                    style={[
                      styles.activityRow,
                      index < Math.min(bookings.length, 6) - 1 && styles.activityRowBorder,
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
                    <View style={[styles.statusBadge, { backgroundColor: `${statusMeta.color}18` }]}>
                      <Text style={[styles.statusBadgeText, { color: statusMeta.color }]}>
                        {statusMeta.label}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>

        {/* ── Account actions ── */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Account</Text>
          <View style={styles.activityList}>
            <TouchableOpacity
              style={[styles.accountRow, styles.accountRowBorder]}
              activeOpacity={0.75}
              onPress={() => router.push("/plans")}
            >
              <View style={styles.accountIconWrap}>
                <CreditCard size={16} color={colors.brand} />
              </View>
              <Text style={styles.accountRowText}>Manage Plan</Text>
              <ChevronRight size={16} color={colors.textMuted} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.accountRow}
              onPress={handleSignOut}
              activeOpacity={0.75}
            >
              <View style={[styles.accountIconWrap, { backgroundColor: "rgba(239,68,68,0.1)" }]}>
                <LogOut size={16} color={colors.error} />
              </View>
              <Text style={styles.signOutText}>Sign Out</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },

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

  // ─── User card ──────────────────────────────────────────────────────────
  userCard: {
    marginHorizontal: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
  },
  userCardTop: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  avatarCircle: {
    width: 68,
    height: 68,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.md,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    shadowRadius: 12,
    elevation: 8,
  },
  avatarInitials: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  userInfo: { flex: 1 },
  displayName: {
    color: colors.textPrimary,
    fontWeight: "700",
    fontSize: fontSize.lg,
    marginBottom: 2,
  },
  userEmail: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    marginBottom: 4,
  },
  memberSinceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  memberSinceText: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
  },

  // ─── Stats ──────────────────────────────────────────────────────────────
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.06)",
  },
  statItem: { flex: 1, alignItems: "center" },
  statValue: {
    color: colors.textPrimary,
    fontSize: fontSize.xl,
    fontWeight: "800",
    letterSpacing: -0.3,
    marginBottom: 2,
  },
  statLabel: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
    fontWeight: "500",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: "rgba(255,255,255,0.06)",
  },

  // ─── Sections ────────────────────────────────────────────────────────────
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

  // ─── Discipline grid ──────────────────────────────────────────────────────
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
    minWidth: 72,
    borderWidth: 1,
  },
  disciplineIconBg: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  disciplineEmoji: {
    fontSize: fontSize.lg,
  },
  disciplineLabel: {
    fontSize: fontSize.xs,
    textTransform: "capitalize",
    fontWeight: "600",
  },

  // ─── Activity list ────────────────────────────────────────────────────────
  activityList: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
  },
  activityRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.md,
  },
  activityRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.05)",
  },
  activityIcon: {
    width: 38,
    height: 38,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  activityEmoji: { fontSize: fontSize.lg },
  activityInfo: { flex: 1 },
  activityVenue: {
    color: colors.textPrimary,
    fontSize: fontSize.sm,
    fontWeight: "600",
    marginBottom: 2,
  },
  activityDate: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  statusBadgeText: {
    fontSize: fontSize.xs,
    fontWeight: "700",
  },

  // ─── Empty activity ───────────────────────────────────────────────────────
  emptyActivity: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
    gap: 6,
  },
  emptyActivityEmoji: { fontSize: 36, marginBottom: 4 },
  emptyActivityTitle: {
    color: colors.textPrimary,
    fontSize: fontSize.base,
    fontWeight: "700",
  },
  emptyActivitySub: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    textAlign: "center",
    lineHeight: 20,
  },

  // ─── Account actions ──────────────────────────────────────────────────────
  accountRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.md,
    gap: 12,
  },
  accountRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.05)",
  },
  accountIconWrap: {
    width: 32,
    height: 32,
    borderRadius: radius.md,
    backgroundColor: "rgba(99,102,241,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  accountRowText: {
    color: colors.textPrimary,
    fontSize: fontSize.sm,
    fontWeight: "500",
    flex: 1,
  },
  signOutText: {
    color: colors.error,
    fontSize: fontSize.sm,
    fontWeight: "500",
    flex: 1,
  },
});
