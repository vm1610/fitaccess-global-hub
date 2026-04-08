import { View, Text, StyleSheet } from "react-native";
import { Award } from "lucide-react-native";
import { colors, fontSize, spacing, radius } from "../../theme";

interface PlanBadgeProps {
  planName: string;
  creditsRemaining: number;
  isUnlimited: boolean;
  creditsPerMonth?: number | null;
}

/**
 * Displays the user's current plan and remaining credits.
 * Automatically handles the Unlimited plan display.
 *
 * @example
 * <PlanBadge planName="Explorer" creditsRemaining={14} isUnlimited={false} creditsPerMonth={20} />
 */
export function PlanBadge({
  planName,
  creditsRemaining,
  isUnlimited,
  creditsPerMonth,
}: PlanBadgeProps) {
  const creditsLabel = isUnlimited
    ? "Unlimited access"
    : `${creditsRemaining} / ${creditsPerMonth ?? "?"} credits left`;

  return (
    <View style={styles.container}>
      <View style={styles.left}>
        <Award size={16} color="#818cf8" />
        <Text style={styles.planName}>{planName} Plan</Text>
      </View>
      <Text style={styles.credits}>{creditsLabel}</Text>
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
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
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
    color: "#818cf8",
    fontSize: fontSize.sm,
    fontWeight: "700",
  },
});
