import { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import QRCode from "react-native-qrcode-svg";
import { RefreshCw, Clock, CheckCircle } from "lucide-react-native";
import { useAuth } from "../../hooks/useAuth";
import { useSubscription } from "../../hooks/useSubscription";
import { LoadingScreen } from "../../components/ui/LoadingScreen";
import { QR_TOKEN_TTL_SECONDS, QR_TOKEN_PREFIX } from "../../constants";
import { colors, spacing, radius, fontSize } from "../../theme";
import { supabase } from "../../lib/supabase";

/** Generates a time-stamped, user-scoped check-in token for the QR code. */
function generateToken(userId: string): string {
  const ts = Math.floor(Date.now() / 1000);
  const rand = Math.random().toString(36).substring(2, 10);
  return `${QR_TOKEN_PREFIX}-${userId.substring(0, 8)}-${ts}-${rand}`.toUpperCase();
}

/**
 * Persists a generated token to the access_tokens table.
 * Errors are swallowed — a failed insert must never block the QR display.
 */
async function saveToken(userId: string, token: string): Promise<void> {
  try {
    await supabase.from("access_tokens").insert({
      user_id: userId,
      token,
      expires_at: new Date(Date.now() + QR_TOKEN_TTL_SECONDS * 1000).toISOString(),
    });
  } catch {
    // Silent — QR display must not be blocked by a persistence failure.
  }
}

/**
 * QR check-in screen. Generates a rotating token tied to the authenticated user.
 * The token auto-refreshes every QR_TOKEN_TTL_SECONDS seconds and can be
 * manually refreshed by tapping the refresh button.
 */
export default function QRScreen() {
  const { user, loading } = useAuth();
  const { planName, creditsRemaining, isUnlimited } = useSubscription(
    user?.id ?? null
  );

  const [token, setToken] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(QR_TOKEN_TTL_SECONDS);

  // Initialise token once we have a userId
  useEffect(() => {
    if (user?.id) {
      const newToken = generateToken(user.id);
      setToken(newToken);
      setSecondsLeft(QR_TOKEN_TTL_SECONDS);
      saveToken(user.id, newToken);
    }
  }, [user?.id]);

  // Countdown + auto-refresh
  useEffect(() => {
    if (!user?.id) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          const newToken = generateToken(user.id!);
          setToken(newToken);
          saveToken(user.id!, newToken);
          return QR_TOKEN_TTL_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [user?.id]);

  const handleRefresh = () => {
    if (!user?.id) return;
    const newToken = generateToken(user.id);
    setToken(newToken);
    setSecondsLeft(QR_TOKEN_TTL_SECONDS);
    saveToken(user.id, newToken);
  };

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const timeStr = `${minutes}:${seconds.toString().padStart(2, "0")}`;
  const urgency = secondsLeft < 60;

  const creditsLabel = isUnlimited
    ? `${planName} Plan · Unlimited access`
    : `${planName} Plan · ${creditsRemaining} credits left`;

  if (loading) return <LoadingScreen />;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.inner}>
        <Text style={styles.title}>Check In</Text>
        <Text style={styles.subtitle}>Show this code to the front desk</Text>

        {/* QR Card */}
        <View style={styles.qrCard}>
          {token ? (
            <QRCode
              value={token}
              size={220}
              color="#0f172a"
              backgroundColor="white"
            />
          ) : (
            <View style={styles.qrPlaceholder}>
              <Text style={styles.qrPlaceholderText}>Not logged in</Text>
            </View>
          )}
        </View>

        {/* Timer */}
        <View style={styles.timerRow}>
          <Clock size={15} color={urgency ? colors.error : "#64748b"} />
          <Text style={[styles.timerText, urgency && styles.timerTextUrgent]}>
            Refreshes in {timeStr}
          </Text>
          <TouchableOpacity
            onPress={handleRefresh}
            style={styles.refreshButton}
            activeOpacity={0.75}
          >
            <RefreshCw size={14} color={colors.brand} />
          </TouchableOpacity>
        </View>

        {/* Instructions */}
        <View style={styles.instructionsCard}>
          {[
            "Walk up to the front desk",
            "Show this QR code to staff",
            "They scan it — you're in",
          ].map((step, i) => (
            <View key={i} style={styles.stepRow}>
              <View style={styles.stepBadge}>
                <Text style={styles.stepNumber}>{i + 1}</Text>
              </View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </View>

        {/* Access note — sourced from useSubscription, never hardcoded */}
        <View style={styles.accessNote}>
          <CheckCircle size={14} color={colors.success} />
          <Text style={styles.accessNoteText}>{creditsLabel}</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  inner: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  title: {
    color: colors.textPrimary,
    fontSize: fontSize.xl,
    fontWeight: "700",
    marginBottom: spacing.xs,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    marginBottom: 32,
  },
  qrCard: {
    backgroundColor: "white",
    borderRadius: 24,
    padding: 32,
    alignItems: "center",
    marginBottom: 24,
    marginHorizontal: spacing.sm,
  },
  qrPlaceholder: {
    width: 220,
    height: 220,
    alignItems: "center",
    justifyContent: "center",
  },
  qrPlaceholderText: {
    color: colors.textSecondary,
  },
  timerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
    gap: 8,
  },
  timerText: {
    fontSize: fontSize.sm,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  timerTextUrgent: {
    color: colors.error,
  },
  refreshButton: {
    marginLeft: spacing.sm,
    backgroundColor: colors.surface,
    padding: 6,
    borderRadius: radius.full,
  },
  instructionsCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: 12,
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  stepBadge: {
    width: 24,
    height: 24,
    backgroundColor: colors.brand,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  stepNumber: {
    color: colors.textPrimary,
    fontSize: fontSize.xs,
    fontWeight: "700",
  },
  stepText: {
    color: "#cbd5e1",
    fontSize: fontSize.sm,
  },
  accessNote: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.lg,
    gap: 6,
  },
  accessNoteText: {
    color: colors.success,
    fontSize: fontSize.sm,
  },
});
