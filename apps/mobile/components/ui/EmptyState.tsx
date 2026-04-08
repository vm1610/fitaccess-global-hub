import { View, Text, StyleSheet } from "react-native";
import { colors, fontSize, spacing } from "../../theme";

interface EmptyStateProps {
  emoji?: string;
  title: string;
  subtitle?: string;
}

/**
 * Rendered when a list or query returns no results.
 *
 * @example
 * <EmptyState emoji="🧗" title="No climbing gyms nearby" subtitle="Try expanding your search" />
 */
export function EmptyState({ emoji = "🏟️", title, subtitle }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>{emoji}</Text>
      <Text style={styles.title}>{title}</Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 80,
    paddingHorizontal: spacing.xxl,
  },
  emoji: {
    fontSize: 48,
    marginBottom: spacing.md,
  },
  title: {
    color: colors.textPrimary,
    fontWeight: "600",
    fontSize: fontSize.lg,
    textAlign: "center",
    marginBottom: spacing.sm,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    textAlign: "center",
  },
});
