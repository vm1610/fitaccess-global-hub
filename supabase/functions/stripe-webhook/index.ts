import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import Stripe from "https://esm.sh/stripe@14?target=deno";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, stripe-signature",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      { status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  const stripeSecretKey = Deno.env.get("STRIPE_SECRET_KEY")!;
  const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET")!;
  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

  const stripe = new Stripe(stripeSecretKey, {
    apiVersion: "2024-04-10",
    httpClient: Stripe.createFetchHttpClient(),
  });

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // Verify Stripe webhook signature
  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return new Response(
      JSON.stringify({ error: "Missing stripe-signature header" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  let event: Stripe.Event;
  try {
    const rawBody = await req.text();
    event = await stripe.webhooks.constructEventAsync(rawBody, signature, webhookSecret);
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return new Response(
      JSON.stringify({ error: "Invalid webhook signature" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;

        // Only handle subscription-mode sessions
        if (session.mode !== "subscription") break;

        const supabaseUserId = session.metadata?.supabase_user_id;
        const planId = session.metadata?.plan_id;
        const stripeSubscriptionId = session.subscription as string;

        if (!supabaseUserId || !planId) {
          console.error("Missing metadata on checkout session:", session.id);
          break;
        }

        // Fetch the Stripe subscription to get period dates
        const stripeSub = await stripe.subscriptions.retrieve(stripeSubscriptionId);
        const currentPeriodStart = new Date(stripeSub.current_period_start * 1000).toISOString();
        const currentPeriodEnd = new Date(stripeSub.current_period_end * 1000).toISOString();

        // Fetch the plan to get credits_per_month
        const { data: plan, error: planError } = await supabase
          .from("plans")
          .select("id, credits_per_month")
          .eq("id", planId)
          .single();

        if (planError || !plan) {
          console.error("Plan not found for ID:", planId, planError);
          break;
        }

        const creditsRemaining = plan.credits_per_month ?? 0;

        // Cancel any existing active subscriptions for this user
        await supabase
          .from("subscriptions")
          .update({ status: "cancelled" })
          .eq("user_id", supabaseUserId)
          .eq("status", "active");

        // Insert fresh active subscription
        const { error: insertError } = await supabase
          .from("subscriptions")
          .insert({
            user_id: supabaseUserId,
            plan_id: planId,
            status: "active",
            credits_remaining: creditsRemaining,
            current_period_start: currentPeriodStart,
            current_period_end: currentPeriodEnd,
            stripe_subscription_id: stripeSubscriptionId,
          });

        if (insertError) {
          console.error("Failed to insert subscription:", insertError);
        } else {
          console.log(`Subscription activated for user ${supabaseUserId}`);
        }
        break;
      }

      case "customer.subscription.deleted": {
        const stripeSub = event.data.object as Stripe.Subscription;
        const stripeSubscriptionId = stripeSub.id;

        const { error } = await supabase
          .from("subscriptions")
          .update({ status: "cancelled" })
          .eq("stripe_subscription_id", stripeSubscriptionId);

        if (error) {
          console.error("Failed to cancel subscription:", error);
        } else {
          console.log(`Subscription cancelled: ${stripeSubscriptionId}`);
        }
        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        const stripeSubscriptionId = invoice.subscription as string;

        if (!stripeSubscriptionId) {
          console.warn("invoice.payment_failed has no subscription ID");
          break;
        }

        const { error } = await supabase
          .from("subscriptions")
          .update({ status: "past_due" })
          .eq("stripe_subscription_id", stripeSubscriptionId);

        if (error) {
          console.error("Failed to mark subscription past_due:", error);
        } else {
          console.log(`Subscription marked past_due: ${stripeSubscriptionId}`);
        }
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return new Response(
      JSON.stringify({ received: true }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("Error processing webhook event:", err);
    const message = err instanceof Error ? err.message : "Internal server error";
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
