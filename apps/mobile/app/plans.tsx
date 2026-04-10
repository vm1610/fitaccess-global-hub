import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Linking,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Check, ArrowLeft, Zap } from "lucide-react-native";
import { supabase } from "../lib/supabase";
import { useAuth } from "../hooks/useAuth";
import { useSubscription } from "../hooks/useSubscription";
import { colors, spacing, radius, fontSize } from "../theme";

// ─── Static plan definitions ─────────────────────────────────────────────────
const PLANS = [
  {
    slug: "starter",
    name: "Starter",
    price: 19,
    creditsLabel: "8 check-ins/month",
    features: [
      "Access to 500+ venues",
      "8 check-ins per month",
      "All disciplines",
    ],
    popular: false,
  },
  {
    slug: "explorer",
    name: "Explorer",
    price: 39,
    creditsLabel: "20 check-ins/month",
    features: [
      "Access to 500+ venues",
      "20 check-ins per month",
      "All disciplines + priority booking",
    ],
    popular: true,
  },
  {
    slug: "unlimited",
    name: "Unlimited",
    price: 79,
    creditsLabel: "Unlimited access",
    features: [
      "Access to 500+ venues",
      "Unlimited check-ins",
      "All disciplines + VIP access",
    ],
    popular: false,
  },
] as const;

type PlanSlug = (typeof PLANS)[number]["slug"];

export default function PlansScreen() {
  const router = useRouter();
  const { success, cancelled } = useLocalSearchParams<{
    success?: string;
    cancelled?: string;
  }>();
  const { user } = useAuth();
  const { subscription, loading: subLoading } = useSubscription(
    user?.id ?? null
  );

  // Per-plan loading state keyed by slug
  const [loadingPlan, setLoadingPlan] = useState<PlanSlug | null>(null);

  // Show success banner when returning from Stripe via deep link
  const showSuccess = success === "true";

  async function handleGetStarted(slug: PlanSlug) {
    if (!user?.id) return;

    setLoadingPlan(slug);
    try {
      const { data, error } = await supabase.functions.invoke(
        "create-checkout",
        { body: { plan_slug: slug, user_id: user.id } }
      );

      if (error) {
        console.error("create-checkout error:", error);
        setLoadingPlan(null);
        return;
      }

      if (data?.url) {
        await Linking.openURL(data.url);
      }
    } catch (err) {
      console.error("Unexpected error:", err);
    } finally {
      setLoadingPlan(null);
    }
  }

  const activePlanSlug = subscription?.plan?.slug as PlanSlug | undefined;

  async function handleDevActivate() {
    if (!user?.id) return;
    const { data: plan, error: planError } = await supabase
      .from("plans")
      .select("id")
      .eq("slug", "explorer")
      .single();
    if (planError || !plan) {
      Alert.alert("Error", "Could not find Explorer plan.");
      return;
    }
    const { error: upsertError } = await supabase
      .from("subscriptions")
      .upsert(
        {
          user_id: user.id,
          plan_id: plan.id,
          status: "active",
          credits_remaining: 20,
          current_period_start: new Date().toISOString(),
          current_period_end: new Date(
            Date.now() + 30 * 24 * 60 * 60 * 1000
          ).toISOString(),
        },
        { onConflict: "user_id" }
      );
    if (upsertError) {
      Alert.alert("Error", upsertError.message);
      return;
    }
    Alert.alert("Done", "Explorer plan activated! Reload the app.");
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Back button */}
      <TouchableOpacity
        style={styles.backBtn}
        onPress={() => router.back()}
        activeOpacity={0.75}
      >
        <ArrowLeft size={20} color={colors.textSecondary} />
      </TouchableOpacity>

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Success banner */}
        {showSuccess && (
          <View style={styles.successBanner}>
            <Zap size={16} color={colors.success} />
            <Text style={styles.successBannerText}>
              Subscription activated! Welcome to FitAccess.
            </Text>
          </View>
        )}

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Choose Your Plan</Text>
          <Text style={styles.subtitle}>
            Monthly membership, cancel anytime
          </Text>
        </View>

        {/* Plan cards */}
        {PLANS.map((plan) => {
          const isActive = activePlanSlug === plan.slug;
          const isLoading = loadingPlan === plan.slug;

          return (
            <View
              key={plan.slug}
              style={[
                styles.card,
                plan.popular && styles.cardPopular,
                isActive && styles.cardActive,
              ]}
            >
              {/* Popular badge */}
              {plan.popular && (
                <View style={styles.popularBadge}>
                  <Text style={styles.popularBadgeText}>Most Popular</Text>
                </View>
              )}

              {/* Active badge */}
              {isActive && (
                <View style={styles.activeBadge}>
                  <Text style={styles.activeBadgeText}>Current Plan</Text>
                </View>
              )}

              {/* Plan name & price */}
              <Text style={styles.planName}>{plan.name}</Text>
              <View style={styles.priceRow}>
                <Text style={styles.priceDollar}>$</Text>
                <Text style={styles.priceAmount}>{plan.price}</Text>
                <Text style={styles.pricePeriod}>/month</Text>
              </View>
              <Text style={styles.creditsLabel}>{plan.creditsLabel}</Text>

              {/* Feature list */}
              <View style={styles.featureList}>
                {plan.features.map((feature) => (
                  <View key={feature} style={styles.featureRow}>
                    <Check
                      size={14}
                      color={plan.popular ? colors.brand : colors.success}
                      style={styles.featureCheck}
                    />
                    <Text style={styles.featureText}>{feature}</Text>
                  </View>
                ))}
              </View>

              {/* CTA button */}
              <TouchableOpacity
                style={[
                  styles.ctaBtn,
                  plan.popular && styles.ctaBtnPopular,
                  isActive && styles.ctaBtnActive,
                ]}
                onPress={() => handleGetStarted(plan.slug)}
                activeOpacity={0.8}
                disabled={isLoading || isActive}
              >
                {isLoading ? (
                  <ActivityIndicator
                    size="small"
                    color={plan.popular ? colors.textPrimary : colors.brand}
                  />
                ) : (
                  <Text
                    style={[
                      styles.ctaBtnText,
                      plan.popular && styles.ctaBtnTextPopular,
                      isActive && styles.ctaBtnTextActive,
                    ]}
                  >
                    {isActive ? "Active" : "Get Started"}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          );
        })}

        <Text style={styles.footer}>
          Prices in USD. Billed monthly. Cancel anytime from your account
          settings.
        </Text>

        {__DEV__ && (
          <TouchableOpacity
            style={styles.devButton}
            onPress={handleDevActivate}
            activeOpacity={0.75}
          >
            <Text style={styles.devButtonText}>⚡ Dev: Activate Explorer Plan</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  backBtn: {
    padding: spacing.md,
    paddingBottom: spacing.sm,
    alignSelf: "flex-start",
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 40,
  },
  successBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(34,197,94,0.12)",
    borderWidth: 1,
    borderColor: "rgba(34,197,94,0.3)",
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: 8,
  },
  successBannerText: {
    color: colors.success,
    fontSize: fontSize.sm,
    fontWeight: "600",
    flex: 1,
  },
  header: {
    marginBottom: spacing.xl,
    marginTop: spacing.sm,
  },
  title: {
    color: colors.textPrimary,
    fontSize: fontSize.xxl,
    fontWeight: "700",
    marginBottom: 6,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.xl,
    marginBottom: spacing.md,
    borderWidth: 1.5,
    borderColor: "transparent",
  },
  cardPopular: {
    borderColor: colors.brand,
    backgroundColor: "#1a1f3a",
  },
  cardActive: {
    borderColor: colors.success,
  },
  popularBadge: {
    alignSelf: "flex-start",
    backgroundColor: colors.brand,
    borderRadius: radius.full,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginBottom: spacing.md,
  },
  popularBadgeText: {
    color: colors.textPrimary,
    fontSize: fontSize.xs,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  activeBadge: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(34,197,94,0.15)",
    borderRadius: radius.full,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: "rgba(34,197,94,0.3)",
  },
  activeBadgeText: {
    color: colors.success,
    fontSize: fontSize.xs,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  planName: {
    color: colors.textPrimary,
    fontSize: fontSize.xl,
    fontWeight: "700",
    marginBottom: 6,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginBottom: 4,
  },
  priceDollar: {
    color: colors.textPrimary,
    fontSize: fontSize.lg,
    fontWeight: "600",
    marginBottom: 4,
  },
  priceAmount: {
    color: colors.textPrimary,
    fontSize: fontSize.xxxl,
    fontWeight: "800",
    lineHeight: 38,
  },
  pricePeriod: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    marginBottom: 6,
    marginLeft: 2,
  },
  creditsLabel: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    marginBottom: spacing.lg,
  },
  featureList: {
    marginBottom: spacing.lg,
    gap: 10,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  featureCheck: {
    marginRight: 8,
  },
  featureText: {
    color: colors.textPrimary,
    fontSize: fontSize.sm,
    flex: 1,
  },
  ctaBtn: {
    borderWidth: 1.5,
    borderColor: colors.brand,
    borderRadius: radius.md,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  ctaBtnPopular: {
    backgroundColor: colors.brand,
    borderColor: colors.brand,
  },
  ctaBtnActive: {
    borderColor: colors.success,
    opacity: 0.6,
  },
  ctaBtnText: {
    color: colors.brand,
    fontSize: fontSize.base,
    fontWeight: "700",
  },
  ctaBtnTextPopular: {
    color: colors.textPrimary,
  },
  ctaBtnTextActive: {
    color: colors.success,
  },
  footer: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
    textAlign: "center",
    marginTop: spacing.sm,
    lineHeight: 18,
  },
  devButton: {
    marginTop: 16,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#334155",
    alignItems: "center",
  },
  devButtonText: {
    color: "#64748b",
    fontSize: 13,
  },
});
