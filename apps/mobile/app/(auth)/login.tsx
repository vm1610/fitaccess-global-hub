import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from "react-native";
import { Link } from "expo-router";
import { supabase } from "../../lib/supabase";
import { colors, spacing, radius, fontSize, shadows } from "../../theme";

/**
 * Login screen — supports email+password sign-in and magic-link OTP.
 * Direct supabase.auth calls are intentional here: this is the auth boundary.
 */
export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState<"email" | "password" | null>(null);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Missing fields", "Please enter your email and password.");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) Alert.alert("Login failed", error.message);
    setLoading(false);
  };

  const handleMagicLink = async () => {
    if (!email) {
      Alert.alert("Email required", "Enter your email to get a magic link.");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
    });
    if (error) {
      Alert.alert("Error", error.message);
    } else {
      Alert.alert("Magic link sent", "Check your email to sign in.");
    }
    setLoading(false);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={styles.inner}>
        {/* Wordmark */}
        <View style={styles.wordmarkRow}>
          <Text style={styles.wordmarkFit}>Fit</Text>
          <Text style={styles.wordmarkAccess}>Access</Text>
        </View>
        <Text style={styles.tagline}>One membership. Every gym.</Text>

        {/* Inputs */}
        <View style={styles.inputGroup}>
          <TextInput
            style={[
              styles.input,
              focusedField === "email" && styles.inputFocused,
            ]}
            placeholder="Email address"
            placeholderTextColor={colors.textMuted}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
            onFocus={() => setFocusedField("email")}
            onBlur={() => setFocusedField(null)}
          />

          <TextInput
            style={[
              styles.input,
              focusedField === "password" && styles.inputFocused,
            ]}
            placeholder="Password"
            placeholderTextColor={colors.textMuted}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            onFocus={() => setFocusedField("password")}
            onBlur={() => setFocusedField(null)}
          />
        </View>

        {/* Sign In CTA */}
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={handleLogin}
          disabled={loading}
          activeOpacity={0.85}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.primaryButtonText}>Sign In</Text>
          )}
        </TouchableOpacity>

        {/* Or divider */}
        <View style={styles.dividerRow}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerLabel}>or</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* Magic link */}
        <TouchableOpacity
          style={styles.outlineButton}
          onPress={handleMagicLink}
          disabled={loading}
          activeOpacity={0.85}
        >
          <Text style={styles.outlineButtonText}>Send Magic Link</Text>
        </TouchableOpacity>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>No account? </Text>
          <Link href="/(auth)/signup" asChild>
            <TouchableOpacity>
              <Text style={styles.footerLink}>Sign up free</Text>
            </TouchableOpacity>
          </Link>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  inner: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
  },
  wordmarkRow: {
    flexDirection: "row",
    alignItems: "baseline",
    marginBottom: spacing.sm,
  },
  wordmarkFit: {
    color: colors.textPrimary,
    fontSize: 36,
    fontWeight: "800",
    letterSpacing: -1,
  },
  wordmarkAccess: {
    color: colors.brand,
    fontSize: 36,
    fontWeight: "800",
    letterSpacing: -1,
  },
  tagline: {
    color: "#94a3b8",
    fontSize: fontSize.base,
    marginBottom: 40,
    letterSpacing: 0.1,
  },
  inputGroup: {
    gap: 12,
    marginBottom: 20,
  },
  input: {
    backgroundColor: colors.surface,
    color: colors.textPrimary,
    paddingHorizontal: spacing.md,
    paddingVertical: 16,
    borderRadius: radius.lg,
    fontSize: fontSize.base,
    borderWidth: 1.5,
    borderColor: "transparent",
  },
  inputFocused: {
    borderColor: colors.brand,
  },
  primaryButton: {
    backgroundColor: "#4f46e5",
    height: 56,
    borderRadius: radius.xl,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
    ...shadows.md,
  },
  primaryButtonText: {
    color: colors.textPrimary,
    fontWeight: "700",
    fontSize: fontSize.base,
    letterSpacing: 0.3,
  },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    gap: 12,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#1e293b",
  },
  dividerLabel: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    fontWeight: "500",
  },
  outlineButton: {
    height: 56,
    borderRadius: radius.xl,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "#334155",
    marginBottom: 32,
  },
  outlineButtonText: {
    color: "#cbd5e1",
    fontWeight: "600",
    fontSize: fontSize.base,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
  },
  footerText: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
  },
  footerLink: {
    color: "#818cf8",
    fontWeight: "700",
    fontSize: fontSize.sm,
  },
});
