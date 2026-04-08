import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ success: false, error: "Method not allowed" }),
      { status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  try {
    const { token, venue_id } = await req.json();

    if (!token || !venue_id) {
      return new Response(
        JSON.stringify({ success: false, error: "Missing required fields: token and venue_id" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    // Step 1: Verify token exists, is unexpired, and unused
    const { data: accessToken, error: tokenError } = await supabase
      .from("access_tokens")
      .select("id, user_id, expires_at, used_at")
      .eq("token", token)
      .gt("expires_at", new Date().toISOString())
      .is("used_at", null)
      .single();

    if (tokenError || !accessToken) {
      return new Response(
        JSON.stringify({ success: false, error: "Invalid, expired, or already-used QR code" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const userId = accessToken.user_id;

    // Step 2 & 3: Get user's active subscription joined with plan
    const { data: subscription, error: subError } = await supabase
      .from("subscriptions")
      .select(`
        id,
        credits_remaining,
        status,
        plans (
          id,
          name,
          credits_per_month
        )
      `)
      .eq("user_id", userId)
      .eq("status", "active")
      .single();

    if (subError || !subscription) {
      return new Response(
        JSON.stringify({ success: false, error: "No active subscription found" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const plan = subscription.plans as { id: string; name: string; credits_per_month: number | null };
    const isUnlimited = plan.credits_per_month === null;

    // Check credits for non-unlimited plans
    if (!isUnlimited && subscription.credits_remaining <= 0) {
      return new Response(
        JSON.stringify({ success: false, error: "No credits remaining" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Step 4: Mark token as used
    const { error: markUsedError } = await supabase
      .from("access_tokens")
      .update({ used_at: new Date().toISOString() })
      .eq("token", token);

    if (markUsedError) {
      console.error("Failed to mark token as used:", markUsedError);
      return new Response(
        JSON.stringify({ success: false, error: "Failed to process check-in" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Step 5: Deduct 1 credit (skip for unlimited)
    let creditsRemaining = subscription.credits_remaining;

    if (!isUnlimited) {
      const { data: updatedSub, error: deductError } = await supabase
        .from("subscriptions")
        .update({ credits_remaining: subscription.credits_remaining - 1 })
        .eq("user_id", userId)
        .eq("status", "active")
        .gt("credits_remaining", 0)
        .select("credits_remaining")
        .single();

      if (deductError || !updatedSub) {
        console.error("Failed to deduct credit:", deductError);
        return new Response(
          JSON.stringify({ success: false, error: "Failed to deduct credit" }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      creditsRemaining = updatedSub.credits_remaining;
    }

    // Step 6: Create booking record
    const creditsUsed = isUnlimited ? 0 : 1;

    const { error: bookingError } = await supabase
      .from("bookings")
      .insert({
        user_id: userId,
        venue_id: venue_id,
        status: "checked_in",
        credits_used: creditsUsed,
        checked_in_at: new Date().toISOString(),
        booked_at: new Date().toISOString(),
      });

    if (bookingError) {
      console.error("Failed to create booking:", bookingError);
      // Non-fatal — check-in already happened; log and continue
    }

    // Step 7: Get user's name from profile
    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name")
      .eq("id", userId)
      .single();

    const userName = profile?.full_name ?? "Member";

    return new Response(
      JSON.stringify({
        success: true,
        user_name: userName,
        plan_name: plan.name,
        credits_remaining: isUnlimited ? null : creditsRemaining,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("Unexpected error:", err);
    return new Response(
      JSON.stringify({ success: false, error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
