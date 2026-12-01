// Partner dashboard calls this when a member's QR code is scanned.
// All the checks and credit changes happen in the check_in() SQL function,
// which runs as the calling partner (their JWT), so it can verify they
// actually run the venue and do the whole check-in in one transaction.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const ERROR_MESSAGES: Record<string, string> = {
  not_authenticated: "Please sign in to the partner dashboard again.",
  not_venue_partner: "Your account isn't set up as a partner for this venue.",
  invalid_token: "Invalid, expired, or already-used QR code.",
  no_active_subscription: "This member doesn't have an active plan.",
  insufficient_credits: "This member doesn't have enough check-ins left.",
};

// The dashboard reads { success, message } from a 200 response, so failures
// are reported in the body rather than as HTTP errors.
function reply(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return reply({ success: false, message: "Method not allowed" }, 405);

  const authHeader = req.headers.get("Authorization");
  if (!authHeader) return reply({ success: false, message: ERROR_MESSAGES.not_authenticated });

  let token: unknown, venueId: unknown;
  try {
    ({ token, venue_id: venueId } = await req.json());
  } catch {
    return reply({ success: false, message: "Invalid request body" }, 400);
  }
  if (typeof token !== "string" || typeof venueId !== "string" || !token || !venueId) {
    return reply({ success: false, message: "Missing token or venue_id" }, 400);
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    {
      global: { headers: { Authorization: authHeader } },
      auth: { autoRefreshToken: false, persistSession: false },
    },
  );

  const { data, error } = await supabase
    .rpc("check_in", { p_token: token.trim(), p_venue_id: venueId })
    .single();

  if (error) {
    const known = ERROR_MESSAGES[error.message];
    if (!known) console.error("check_in failed:", error);
    return reply({ success: false, message: known ?? "Check-in failed. Please try again." });
  }

  const row = data as {
    user_name: string;
    plan_name: string;
    credits_remaining: number | null;
    was_prebooked: boolean;
  };
  return reply({
    success: true,
    user_name: row.user_name,
    plan_name: row.plan_name,
    credits_remaining: row.credits_remaining,
    was_prebooked: row.was_prebooked,
  });
});
