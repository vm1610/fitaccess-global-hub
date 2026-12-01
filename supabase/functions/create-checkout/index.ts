import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import Stripe from "https://esm.sh/stripe@14?target=deno";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

// Always respond 200 — errors are in { success: false, error: "..." }
function ok(body: object) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { plan_slug } = await req.json();

    if (!plan_slug) {
      return ok({ success: false, error: "Missing plan_slug" });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const stripeSecretKey = Deno.env.get("STRIPE_SECRET_KEY");

    if (!stripeSecretKey) {
      return ok({ success: false, error: "Stripe is not configured yet. Contact support." });
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    // The user comes from their verified JWT, never from the request body,
    // so nobody can start a checkout (or create a Stripe customer) for someone else.
    const jwt = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
    const { data: authData, error: authError } = await supabase.auth.getUser(jwt);
    if (authError || !authData?.user) {
      return ok({ success: false, error: "Please sign in again." });
    }
    const user_id = authData.user.id;

    const stripe = new Stripe(stripeSecretKey, {
      apiVersion: "2024-04-10",
      httpClient: Stripe.createFetchHttpClient(),
    });

    // 1. Get plan + price ID
    const { data: plan } = await supabase
      .from("plans")
      .select("id, name, slug, stripe_price_id, is_active")
      .eq("slug", plan_slug)
      .eq("is_active", true)
      .maybeSingle();

    if (!plan) {
      return ok({ success: false, error: `Plan not found: ${plan_slug}` });
    }
    if (!plan.stripe_price_id) {
      return ok({ success: false, error: "This plan is not yet available for purchase." });
    }

    // 2. Email for the Stripe customer
    const userEmail = authData.user.email;

    // 3. Get or create profile
    let { data: profile } = await supabase
      .from("profiles")
      .select("id, full_name, stripe_customer_id")
      .eq("id", user_id)
      .maybeSingle();

    if (!profile) {
      const { data: created } = await supabase
        .from("profiles")
        .insert({ id: user_id, full_name: authData.user.user_metadata?.full_name ?? null })
        .select("id, full_name, stripe_customer_id")
        .maybeSingle();
      profile = created;
    }

    if (!profile) {
      return ok({ success: false, error: "Could not create user profile." });
    }

    // 4. Get or create Stripe customer
    let stripeCustomerId = profile.stripe_customer_id;
    if (!stripeCustomerId) {
      const customer = await stripe.customers.create({
        email: userEmail,
        name: profile.full_name ?? undefined,
        metadata: { supabase_user_id: user_id },
      });
      stripeCustomerId = customer.id;
      await supabase
        .from("profiles")
        .update({ stripe_customer_id: stripeCustomerId })
        .eq("id", user_id);
    }

    // 5. Create Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer: stripeCustomerId,
      line_items: [{ price: plan.stripe_price_id, quantity: 1 }],
      success_url: "fitaccess://plans?success=true",
      cancel_url: "fitaccess://plans?cancelled=true",
      metadata: { supabase_user_id: user_id, plan_slug, plan_id: plan.id },
      subscription_data: {
        metadata: { supabase_user_id: user_id, plan_slug, plan_id: plan.id },
      },
    });

    return ok({ success: true, url: session.url });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal server error";
    console.error("create-checkout error:", message, err);
    return ok({ success: false, error: message });
  }
});
