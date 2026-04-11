import { useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { colors, spacing, radius, fontSize, shadows } from "../theme";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const ONBOARDING_KEY = "onboarding_complete";

interface Screen {
  emoji: string;
  title: string;
  subtitle: string;
  pills?: { label: string }[];
}

const SCREENS: Screen[] = [
  {
    emoji: "🌍",
    title: "Your fitness passport",
    subtitle:
      "One membership unlocks gyms, climbing walls, pools, studios and more — in any city.",
  },
  {
    emoji: "📲",
    title: "Check in with a QR",
    subtitle:
      "Walk in, tap Check In, show your code. Staff scans it — you're in. No apps, no forms.",
  },
  {
    emoji: "💳",
    title: "Choose your plan",
    subtitle:
      "Starter, Explorer, or Unlimited. All disciplines included. Cancel anytime.",
    pills: [
      { label: "Starter $19" },
      { label: "Explorer $39" },
      { label: "Unlimited $79" },
    ],
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;

  const isLast = step === SCREENS.length - 1;
  const current = SCREENS[step];

  function transitionTo(nextStep: number) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: -20,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setStep(nextStep);
      slideAnim.setValue(20);
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    });
  }

  async function handleNext() {
    if (isLast) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await AsyncStorage.setItem(ONBOARDING_KEY, "true");
      router.replace("/(tabs)");
    } else {
      transitionTo(step + 1);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.inner}>
        {/* Animated content area */}
        <Animated.View
          style={[
            styles.content,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          {/* Emoji */}
          <View style={styles.emojiWrapper}>
            <Text style={styles.emoji}>{current.emoji}</Text>
          </View>

          {/* Text */}
          <Text style={styles.title}>{current.title}</Text>
          <Text style={styles.subtitle}>{current.subtitle}</Text>

          {/* Plan pills (screen 3 only) */}
          {current.pills && (
            <View style={styles.pillsRow}>
              {current.pills.map((pill) => (
                <View key={pill.label} style={styles.planPill}>
                  <Text style={styles.planPillText}>{pill.label}</Text>
                </View>
              ))}
            </View>
          )}
        </Animated.View>

        {/* Progress dots */}
        <View style={styles.dotsRow}>
          {SCREENS.map((_, i) => (
            <View
              key={i}
              style={[styles.dot, i === step ? styles.dotActive : styles.dotInactive]}
            />
          ))}
        </View>

        {/* CTA button */}
        <TouchableOpacity
          style={styles.button}
          onPress={handleNext}
          activeOpacity={0.85}
        >
          <Text style={styles.buttonText}>
            {isLast ? "Get Started →" : "Next →"}
          </Text>
        </TouchableOpacity>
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
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
    justifyContent: "flex-end",
  },

  // ─── Content ──────────────────────────────────────────────────────────────
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: spacing.xxl,
  },
  emojiWrapper: {
    width: 120,
    height: 120,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.xxl,
    ...shadows.lg,
    borderWidth: 1,
    borderColor: "rgba(99, 102, 241, 0.2)",
  },
  emoji: {
    fontSize: 56,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 32,
    fontWeight: "800",
    letterSpacing: -0.8,
    textAlign: "center",
    marginBottom: spacing.md,
    lineHeight: 40,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: fontSize.base,
    textAlign: "center",
    lineHeight: 24,
    maxWidth: SCREEN_WIDTH - 80,
  },

  // ─── Plan pills ───────────────────────────────────────────────────────────
  pillsRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: spacing.xl,
    flexWrap: "wrap",
    justifyContent: "center",
  },
  planPill: {
    backgroundColor: colors.surface,
    borderRadius: radius.full,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "rgba(99, 102, 241, 0.35)",
  },
  planPillText: {
    color: colors.brand,
    fontSize: fontSize.sm,
    fontWeight: "700",
    letterSpacing: 0.2,
  },

  // ─── Progress dots ────────────────────────────────────────────────────────
  dotsRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    marginBottom: spacing.xl,
  },
  dot: {
    height: 6,
    borderRadius: radius.full,
  },
  dotActive: {
    width: 24,
    backgroundColor: colors.brand,
  },
  dotInactive: {
    width: 6,
    backgroundColor: colors.surfaceAlt,
  },

  // ─── CTA button ───────────────────────────────────────────────────────────
  button: {
    height: 56,
    backgroundColor: colors.brand,
    borderRadius: radius.lg,
    alignItems: "center",
    justifyContent: "center",
    ...shadows.md,
  },
  buttonText: {
    color: colors.textPrimary,
    fontSize: fontSize.base,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
});
