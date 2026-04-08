import { View, ActivityIndicator, StyleSheet } from "react-native";
import { colors } from "../../theme";

/**
 * Full-screen loading spinner.
 * Use while async data is being fetched on initial render.
 */
export function LoadingScreen() {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={colors.brand} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
  },
});
