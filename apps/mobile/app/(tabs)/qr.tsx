import { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import QRCode from "react-native-qrcode-svg";
import { RefreshCw, Clock, CheckCircle, XCircle, MapPin, Zap } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import { useAuth } from "../../hooks/useAuth";
import { useSubscription } from "../../hooks/useSubscription";
import { useBookings } from "../../hooks/useBookings";
import { LoadingScreen } from "../../components/ui/LoadingScreen";
import { QR_TOKEN_TTL_SECONDS, QR_TOKEN_PREFIX, VENUE_CATEGORIES } from "../../constants";
import { colors, spacing, radius, fontSize, shadows } from "../../theme";
import { supabase } from "../../lib/supabase";

function generateToken(userId: string): string {
  const ts = Math.floor(Date.now() / 1000);
  const rand = Math.random().toString(36).substring(2, 10);
  return `${QR_TOKEN_PREFIX}-${userId.substring(0, 8)}-${ts}-${rand}`.toUpperCase();
}

async function saveToken(userId: string, token: string): Promise<void> {
  try {
    await supabase.from("access_tokens").insert({
      user_id: userId,
      token,
      expires_at: new Date(Date.now() + QR_TOKEN_TTL_SECONDS * 1000).toISOString(),
    });
  } catch {
    // Non-fatal — QR display must not be blocked.
  }
}

export default function QRScreen() {
  const { user, loading } = useAuth();
  const { planName, creditsRemaining, isUnlimited } = useSubscription(user?.id ?? null);
  const { pendingBooking, cancelBooking, refetch } = useBookings(user?.id ?? null);

  const [token, setToken] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(QR_TOKEN_TTL_SECONDS);
  const [cancelling, setCancelling] = useState(false);

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // Pulse ring
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 0.25, duration: 1400, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1400, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulseAnim]);

  // Fade in QR card
  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
  }, [fadeAnim]);

  // Init token
  useEffect(() => {
    if (user?.id) {
      const t = generateToken(user.id);
      setToken(t);
      setSecondsLeft(QR_TOKEN_TTL_SECONDS);
      saveToken(user.id, t);
    }
  }, [user?.id]);

  // Countdown + auto-refresh
  useEffect(() => {
    if (!user?.id) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          const t = generateToken(user.id!);
          setToken(t);
          saveToken(user.id!, t);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          return QR_TOKEN_TTL_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [user?.id]);

  function handleRefresh() {
    if (!user?.id) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const t = generateToken(user.id);
    setToken(t);
    setSecondsLeft(QR_TOKEN_TTL_SECONDS);
    saveToken(user.id, t);
  }

  async function handleCancelBooking() {
    if (!pendingBooking) return;
    const venueName = pendingBooking.venue?.name ?? "this venue";

    Alert.alert(
      "Cancel Booking",
      `Cancel your booking at ${venueName}? Your check-in will be refunded.`,
      [
        { text: "Keep It", style: "cancel" },
        {
          text: "Cancel Booking",
          style: "destructive",
          onPress: async () => {
            setCancelling(true);
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            const { error } = await cancelBooking(pendingBooking.id);
            setCancelling(false);
            if (error) {
              Alert.alert("Couldn't Cancel", error);
            } else {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              refetch();
            }
          },
        },
      ]
    );
  }

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const timeStr = `${minutes}:${seconds.toString().padStart(2, "0")}`;
  const urgency = secondsLeft < 60;

  const creditsLabel = isUnlimited
    ? `${planName} · Unlimited check-ins`
    : `${planName} · ${creditsRemaining} check-in${creditsRemaining !== 1 ? "s" : ""} left`;

  const pendingEmoji =
    VENUE_CATEGORIES.find((c) => c.id === pendingBooking?.venue?.category)?.emoji ?? "🏟️";

  if (loading) return <LoadingScreen />;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.inner}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Check In</Text>
          <Text style={styles.subtitle}>Show this code at the front desk</Text>
        </View>

        {/* QR with pulse ring */}
        <Animated.View style={[styles.qrWrapper, { opacity: fadeAnim }]}>
          <Animated.View style={[styles.pulseRing, { opacity: pulseAnim }]} />
          <View style={styles.qrCard}>
            {token ? (
              <QRCode
                value={token}
                size={200}
                color="#0f172a"
                backgroundColor="white"
              />
            ) : (
              <View style={styles.qrPlaceholder} />
            )}
          </View>
        </Animated.View>

        {/* Timer row */}
        <View style={styles.timerRow}>
          <Clock size={14} color={urgency ? colors.error : colors.textMuted} />
          <Text style={[styles.timerText, urgency && styles.timerTextUrgent]}>
            Refreshes in {timeStr}
          </Text>
          <TouchableOpacity onPress={handleRefresh} style={styles.refreshBtn} activeOpacity={0.75}>
            <RefreshCw size={14} color={colors.brand} />
          </TouchableOpacity>
        </View>

        {/* Active booking card */}
        {pendingBooking ? (
          <View style={styles.bookingCard}>
            <View style={styles.bookingCardTop}>
              <View style={styles.bookingIconWrap}>
                <Text style={styles.bookingEmoji}>{pendingEmoji}</Text>
              </View>
              <View style={styles.bookingInfo}>
                <Text style={styles.bookingLabel}>Active booking</Text>
                <Text style={styles.bookingVenue} numberOfLines={1}>
                  {pendingBooking.venue?.name ?? "Unknown venue"}
                </Text>
                <View style={styles.bookingLocationRow}>
                  <MapPin size={11} color={colors.textMuted} />
                  <Text style={styles.bookingCity}>
                    {pendingBooking.venue?.city ?? "—"}
                  </Text>
                </View>
              </View>
              <View style={styles.activeDot} />
            </View>
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={handleCancelBooking}
              activeOpacity={0.75}
              disabled={cancelling}
            >
              <XCircle size={14} color={colors.error} />
              <Text style={styles.cancelBtnText}>
                {cancelling ? "Cancelling…" : "Cancel Booking"}
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.openAccessCard}>
            <Zap size={14} color={colors.brand} />
            <Text style={styles.openAccessText}>Valid at any partner venue</Text>
          </View>
        )}

        {/* Step instructions */}
        <View style={styles.stepsCard}>
          {[
            "Walk up to the front desk",
            "Show this QR code to staff",
            "They scan it — you're in",
          ].map((step, i) => (
            <View key={i} style={[styles.stepRow, i < 2 && styles.stepRowBorder]}>
              <View style={styles.stepBadge}>
                <Text style={styles.stepNumber}>{i + 1}</Text>
              </View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </View>

        {/* Access note */}
        <View style={styles.accessNote}>
          <CheckCircle size={13} color={colors.success} />
          <Text style={styles.accessNoteText}>{creditsLabel}</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  inner: { flex: 1, paddingHorizontal: spacing.lg, paddingTop: spacing.sm },

  header: { marginBottom: spacing.md },
  title: {
    color: colors.textPrimary,
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.5,
    marginBottom: 2,
  },
  subtitle: { color: colors.textSecondary, fontSize: fontSize.sm },

  // ─── QR ──────────────────────────────────────────────────────────────────
  qrWrapper: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.sm,
  },
  pulseRing: {
    position: "absolute",
    width: 300,
    height: 300,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: colors.brand,
  },
  qrCard: {
    backgroundColor: "white",
    borderRadius: 20,
    padding: 28,
    alignItems: "center",
    ...shadows.lg,
  },
  qrPlaceholder: { width: 200, height: 200 },

  // ─── Timer ───────────────────────────────────────────────────────────────
  timerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginBottom: spacing.md,
  },
  timerText: { color: colors.textMuted, fontSize: fontSize.sm, fontWeight: "600" },
  timerTextUrgent: { color: colors.error },
  refreshBtn: {
    backgroundColor: colors.surface,
    padding: 6,
    borderRadius: radius.full,
    marginLeft: 4,
  },

  // ─── Active booking card ─────────────────────────────────────────────────
  bookingCard: {
    backgroundColor: "rgba(99,102,241,0.08)",
    borderWidth: 1,
    borderColor: "rgba(99,102,241,0.3)",
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  bookingCardTop: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  bookingIconWrap: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.sm,
  },
  bookingEmoji: { fontSize: 22 },
  bookingInfo: { flex: 1 },
  bookingLabel: {
    color: colors.brand,
    fontSize: fontSize.xs,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  bookingVenue: {
    color: colors.textPrimary,
    fontSize: fontSize.base,
    fontWeight: "700",
    marginBottom: 2,
  },
  bookingLocationRow: { flexDirection: "row", alignItems: "center", gap: 3 },
  bookingCity: { color: colors.textMuted, fontSize: fontSize.xs },
  activeDot: {
    width: 8,
    height: 8,
    borderRadius: radius.full,
    backgroundColor: colors.success,
    alignSelf: "flex-start",
    marginTop: 4,
  },
  cancelBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: "rgba(239,68,68,0.25)",
    backgroundColor: "rgba(239,68,68,0.07)",
  },
  cancelBtnText: { color: colors.error, fontSize: fontSize.sm, fontWeight: "600" },

  // ─── Open access pill ─────────────────────────────────────────────────────
  openAccessCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: radius.lg,
    backgroundColor: "rgba(99,102,241,0.08)",
    borderWidth: 1,
    borderColor: "rgba(99,102,241,0.2)",
    marginBottom: spacing.md,
  },
  openAccessText: { color: colors.brand, fontSize: fontSize.sm, fontWeight: "600" },

  // ─── Steps ───────────────────────────────────────────────────────────────
  stepsCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
    overflow: "hidden",
  },
  stepRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: spacing.md },
  stepRowBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  stepBadge: {
    width: 24,
    height: 24,
    borderRadius: radius.full,
    backgroundColor: colors.brand,
    alignItems: "center",
    justifyContent: "center",
  },
  stepNumber: { color: colors.textPrimary, fontSize: fontSize.xs, fontWeight: "700" },
  stepText: { color: colors.textSecondary, fontSize: fontSize.sm },

  // ─── Access note ─────────────────────────────────────────────────────────
  accessNote: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  accessNoteText: { color: colors.success, fontSize: fontSize.sm },
});
