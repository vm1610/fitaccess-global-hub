import { View, Text, StyleSheet } from "react-native";
import { Award } from "lucide-react-native";
import { colors, fontSize, spacing, radius } from "../../theme";

interface PlanBadgeProps {
  planName: string;
  creditsRemaining: number;
  isUnlimited: boolean;
  creditsPerMonth?: number | null;
}

export function PlanBadge({
  planName,
  creditsRemaining,
  isUnlimited,
  creditsPerMonth,
}: PlanBadgeProps) {
  const creditsLabel = isUnlimited
    ? "Unlimited check-ins"
    : `${creditsRemaining} of ${creditsPerMonth ?? "?"} check-ins left`;

  const used =
    !isUnlimited && creditsPerMonth
      ? creditsPerMonth - creditsRemaining
      : null;
  const progress =
    !isUnlimited && creditsPerMonth
      ? Math.max(0, Math.min(1, creditsRemaining / creditsPerMonth))
      : null;

  // Green → amber → red based on remaining
  const barColor =
    progress === null
      ? colors.brand
      : progress > 0.5
      ? colors.success
      : progress > 0.25
      ? "#f59e0b"
      : colors.error;

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.left}>
          <Award size={15} color="#818cf8" />
          <Text style={styles.planName}>{planName} Plan</Text>
        </View>
        <Text style={[styles.credits, { color: barColor }]}>{creditsLabel}</Text>
      </View>

      {/* Progress bar — only for metered plans */}
      {progress !== null && (
        <View style={styles.barTrack}>
          <View style={[styles.barFill, { width: `${progress * 100}%`, backgroundColor: barColor }]} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "rgba(99, 102, 241, 0.12)",
    borderWidth: 1,
    borderColor: "rgba(99, 102, 241, 0.35)",
    borderRadius: radius.md,
    padding: spacing.sm + 4,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 0,
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  planName: {
    color: "#a5b4fc",
    fontWeight: "600",
    fontSize: fontSize.sm,
  },
  credits: {
    fontSize: fontSize.sm,
    fontWeight: "700",
  },
  barTrack: {
    marginTop: 10,
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(99, 102, 241, 0.18)",
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: 2,
  },
});
