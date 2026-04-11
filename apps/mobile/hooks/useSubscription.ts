import { useEffect, useState } from "react";
import { AppState } from "react-native";
import { supabase } from "../lib/supabase";
import type { Subscription, Plan } from "../lib/database.types";

interface SubscriptionWithPlan extends Subscription {
  plan: Plan;
}

interface SubscriptionState {
  subscription: SubscriptionWithPlan | null;
  creditsRemaining: number;
  isUnlimited: boolean;
  planName: string;
  loading: boolean;
}

/**
 * Returns the current user's active subscription and credit balance.
 * creditsRemaining is Infinity when on the Unlimited plan.
 *
 * @example
 * const { planName, creditsRemaining, isUnlimited } = useSubscription(userId);
 */
export function useSubscription(userId: string | null): SubscriptionState {
  const [subscription, setSubscription] =
    useState<SubscriptionWithPlan | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    async function fetchSubscription() {
      const { data } = await supabase
        .from("subscriptions")
        .select("*, plan:plans(*)")
        .eq("user_id", userId!)
        .eq("status", "active")
        .order("created_at", { ascending: false })
        .limit(1)
        .single();

      setSubscription(data as SubscriptionWithPlan | null);
      setLoading(false);
    }

    fetchSubscription();

    // Refetch whenever the app comes back to the foreground — catches the
    // case where the user leaves for Stripe checkout and returns.
    const listener = AppState.addEventListener("change", (state) => {
      if (state === "active") fetchSubscription();
    });

    return () => listener.remove();
  }, [userId]);

  const plan = subscription?.plan;
  const isUnlimited = plan?.credits_per_month === null;

  return {
    subscription,
    creditsRemaining: isUnlimited
      ? Infinity
      : (subscription?.credits_remaining ?? 0),
    isUnlimited,
    planName: plan?.name ?? "No Plan",
    loading,
  };
}
