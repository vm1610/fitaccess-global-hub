-- Security hardening
--
-- Before this migration a client holding the public anon key could:
--   * insert/update its own `subscriptions` row (i.e. give itself credits),
--   * call book_venue / cancel_booking with any user's id and any credit cost,
--   * mint its own QR access tokens (generated client-side with Math.random),
--   * check members in at any venue from the partner dashboard.
-- A booked visit was also charged twice: once at booking, once at QR check-in.
--
-- After it, every credit change happens inside SECURITY DEFINER functions that
-- take the caller from auth.uid(), and partners are scoped to their venues.

-- ── 1. Remove direct client writes ──────────────────────────────────────────
DROP POLICY IF EXISTS "Users create own subscription" ON subscriptions;
DROP POLICY IF EXISTS "Users update own subscription" ON subscriptions;
DROP POLICY IF EXISTS "Users create own bookings"     ON bookings;
DROP POLICY IF EXISTS "Users update own bookings"     ON bookings;
DROP POLICY IF EXISTS "Users create own tokens"       ON access_tokens;
DROP POLICY IF EXISTS "Users update own tokens"       ON access_tokens;

-- Users may still edit their display name/avatar, but not billing fields.
REVOKE UPDATE ON profiles FROM anon, authenticated;
GRANT UPDATE (full_name, avatar_url) ON profiles TO authenticated;

-- ── 2. Venue partners ───────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS venue_partners (
  user_id    UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  venue_id   UUID NOT NULL REFERENCES venues(id)   ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (user_id, venue_id)
);
ALTER TABLE venue_partners ENABLE ROW LEVEL SECURITY;
-- Rows are added by an admin (service role); partners can see their own links.
CREATE POLICY "Partners read own venue links" ON venue_partners
  FOR SELECT USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.is_venue_partner(p_venue_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM venue_partners
     WHERE user_id = auth.uid() AND venue_id = p_venue_id
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public;

CREATE POLICY "Partners read their venue bookings" ON bookings
  FOR SELECT USING (public.is_venue_partner(venue_id));

-- Partners see the names of members who booked or checked in at their venues.
CREATE POLICY "Partners read profiles of their venue members" ON profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM bookings b
       WHERE b.user_id = profiles.id AND public.is_venue_partner(b.venue_id)
    )
  );

CREATE INDEX IF NOT EXISTS bookings_venue_idx       ON bookings (venue_id, booked_at DESC);
CREATE INDEX IF NOT EXISTS bookings_user_status_idx ON bookings (user_id, status);
CREATE INDEX IF NOT EXISTS subscriptions_user_active_idx
  ON subscriptions (user_id) WHERE status = 'active';

-- ── 3. Booking: caller from auth.uid(), cost from the venue row ──────────────
DROP FUNCTION IF EXISTS public.book_venue(UUID, UUID, INTEGER);

CREATE OR REPLACE FUNCTION public.book_venue(p_venue_id UUID)
RETURNS UUID AS $$
DECLARE
  v_user_id      UUID := auth.uid();
  v_cost         INTEGER;
  v_sub_id       UUID;
  v_credits      INTEGER;
  v_is_unlimited BOOLEAN;
  v_booking_id   UUID;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;

  SELECT credits_required INTO v_cost
    FROM venues WHERE id = p_venue_id AND is_active;
  IF v_cost IS NULL THEN
    RAISE EXCEPTION 'venue_not_found';
  END IF;

  IF EXISTS (
    SELECT 1 FROM bookings
     WHERE user_id = v_user_id AND venue_id = p_venue_id AND status = 'confirmed'
  ) THEN
    RAISE EXCEPTION 'already_booked';
  END IF;

  -- Lock the subscription row so concurrent bookings can't overspend.
  SELECT s.id, s.credits_remaining, (pl.credits_per_month IS NULL)
    INTO v_sub_id, v_credits, v_is_unlimited
    FROM subscriptions s
    JOIN plans pl ON pl.id = s.plan_id
   WHERE s.user_id = v_user_id AND s.status = 'active'
   ORDER BY s.created_at DESC
   LIMIT 1
   FOR UPDATE OF s;

  IF v_sub_id IS NULL THEN
    RAISE EXCEPTION 'no_active_subscription';
  END IF;

  IF NOT v_is_unlimited AND v_credits < v_cost THEN
    RAISE EXCEPTION 'insufficient_credits';
  END IF;

  INSERT INTO bookings (user_id, venue_id, status, credits_used)
  VALUES (v_user_id, p_venue_id, 'confirmed', CASE WHEN v_is_unlimited THEN 0 ELSE v_cost END)
  RETURNING id INTO v_booking_id;

  IF NOT v_is_unlimited THEN
    UPDATE subscriptions SET credits_remaining = credits_remaining - v_cost
     WHERE id = v_sub_id;
  END IF;

  RETURN v_booking_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- ── 4. Cancel: only your own booking; refund to your active subscription ────
DROP FUNCTION IF EXISTS public.cancel_booking(UUID, UUID);

CREATE OR REPLACE FUNCTION public.cancel_booking(p_booking_id UUID)
RETURNS void AS $$
DECLARE
  v_user_id      UUID := auth.uid();
  v_credits_used INTEGER;
  v_status       TEXT;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;

  SELECT credits_used, status INTO v_credits_used, v_status
    FROM bookings
   WHERE id = p_booking_id AND user_id = v_user_id
   FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'booking_not_found';
  END IF;
  IF v_status = 'checked_in' THEN
    RAISE EXCEPTION 'already_checked_in';
  END IF;
  IF v_status = 'cancelled' THEN
    RAISE EXCEPTION 'already_cancelled';
  END IF;

  UPDATE bookings SET status = 'cancelled' WHERE id = p_booking_id;

  -- credits_used is 0 for unlimited plans, so this is a no-op for them.
  IF v_credits_used > 0 THEN
    UPDATE subscriptions SET credits_remaining = credits_remaining + v_credits_used
     WHERE id = (
       SELECT id FROM subscriptions
        WHERE user_id = v_user_id AND status = 'active'
        ORDER BY created_at DESC LIMIT 1
     );
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- ── 5. QR tokens are issued by the server ───────────────────────────────────
CREATE OR REPLACE FUNCTION public.issue_access_token()
RETURNS TABLE (token TEXT, expires_at TIMESTAMPTZ) AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_token   TEXT;
  v_expires TIMESTAMPTZ := NOW() + INTERVAL '5 minutes';
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;

  -- Only one live code per member: retire any unused ones.
  UPDATE access_tokens a SET expires_at = NOW()
   WHERE a.user_id = v_user_id AND a.used_at IS NULL AND a.expires_at > NOW();

  -- gen_random_uuid() is backed by a CSPRNG; two give 244 random bits.
  v_token := 'FA-' || upper(replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''));

  INSERT INTO access_tokens (user_id, token, expires_at)
  VALUES (v_user_id, v_token, v_expires);

  RETURN QUERY SELECT v_token, v_expires;
END;
$$ LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public;

-- ── 6. Check-in: atomic, partner-scoped, no double charge ───────────────────
CREATE OR REPLACE FUNCTION public.check_in(p_token TEXT, p_venue_id UUID)
RETURNS TABLE (
  booking_id        UUID,
  user_name         TEXT,
  plan_name         TEXT,
  credits_remaining INTEGER,
  was_prebooked     BOOLEAN
) AS $$
DECLARE
  v_token_id     UUID;
  v_user_id      UUID;
  v_booking_id   UUID;
  v_sub_id       UUID;
  v_credits      INTEGER;
  v_is_unlimited BOOLEAN;
  v_plan_name    TEXT;
  v_cost         INTEGER;
  v_prebooked    BOOLEAN := FALSE;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;
  IF NOT public.is_venue_partner(p_venue_id) THEN
    RAISE EXCEPTION 'not_venue_partner';
  END IF;

  -- Lock the token so two scanners can't redeem it at the same time.
  SELECT id, user_id INTO v_token_id, v_user_id
    FROM access_tokens
   WHERE token = p_token AND used_at IS NULL AND expires_at > NOW()
   FOR UPDATE;
  IF v_token_id IS NULL THEN
    RAISE EXCEPTION 'invalid_token';
  END IF;

  SELECT s.id, s.credits_remaining, (pl.credits_per_month IS NULL), pl.name
    INTO v_sub_id, v_credits, v_is_unlimited, v_plan_name
    FROM subscriptions s
    JOIN plans pl ON pl.id = s.plan_id
   WHERE s.user_id = v_user_id AND s.status = 'active'
   ORDER BY s.created_at DESC
   LIMIT 1
   FOR UPDATE OF s;
  IF v_sub_id IS NULL THEN
    RAISE EXCEPTION 'no_active_subscription';
  END IF;

  -- A booking made in the app was already paid for: just check it in.
  SELECT b.id INTO v_booking_id
    FROM bookings b
   WHERE b.user_id = v_user_id AND b.venue_id = p_venue_id AND b.status = 'confirmed'
   ORDER BY b.booked_at DESC
   LIMIT 1
   FOR UPDATE;

  IF v_booking_id IS NOT NULL THEN
    v_prebooked := TRUE;
    UPDATE bookings SET status = 'checked_in', checked_in_at = NOW()
     WHERE id = v_booking_id;
  ELSE
    -- Walk-in: charge the venue's price now.
    SELECT credits_required INTO v_cost FROM venues WHERE id = p_venue_id;
    IF NOT v_is_unlimited AND v_credits < v_cost THEN
      RAISE EXCEPTION 'insufficient_credits';
    END IF;

    INSERT INTO bookings (user_id, venue_id, status, credits_used, checked_in_at)
    VALUES (v_user_id, p_venue_id, 'checked_in',
            CASE WHEN v_is_unlimited THEN 0 ELSE v_cost END, NOW())
    RETURNING id INTO v_booking_id;

    IF NOT v_is_unlimited THEN
      UPDATE subscriptions s SET credits_remaining = s.credits_remaining - v_cost
       WHERE s.id = v_sub_id
      RETURNING s.credits_remaining INTO v_credits;
    END IF;
  END IF;

  UPDATE access_tokens SET used_at = NOW(), booking_id = v_booking_id
   WHERE id = v_token_id;

  RETURN QUERY
  SELECT v_booking_id,
         COALESCE((SELECT full_name FROM profiles WHERE id = v_user_id), 'Member'),
         v_plan_name,
         CASE WHEN v_is_unlimited THEN NULL ELSE v_credits END,
         v_prebooked;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- ── 7. Who may call what ────────────────────────────────────────────────────
REVOKE ALL ON FUNCTION public.book_venue(UUID)         FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.cancel_booking(UUID)     FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.issue_access_token()     FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.check_in(TEXT, UUID)     FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.is_venue_partner(UUID)   FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.book_venue(UUID)       TO authenticated;
GRANT EXECUTE ON FUNCTION public.cancel_booking(UUID)   TO authenticated;
GRANT EXECUTE ON FUNCTION public.issue_access_token()   TO authenticated;
GRANT EXECUTE ON FUNCTION public.check_in(TEXT, UUID)   TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_venue_partner(UUID) TO authenticated;
