-- Atomic venue booking with credit deduction.
-- Returns the new booking ID or raises one of:
--   'no_active_subscription' — user has no active sub
--   'insufficient_credits'  — not enough credits and not unlimited
CREATE OR REPLACE FUNCTION public.book_venue(
  p_user_id        UUID,
  p_venue_id       UUID,
  p_credits_required INTEGER
)
RETURNS UUID AS $$
DECLARE
  v_sub_id          UUID;
  v_credits_remaining INTEGER;
  v_is_unlimited    BOOLEAN;
  v_booking_id      UUID;
BEGIN
  -- Lock the subscription row to prevent race conditions
  SELECT s.id, s.credits_remaining, (pl.credits_per_month IS NULL)
  INTO v_sub_id, v_credits_remaining, v_is_unlimited
  FROM subscriptions s
  JOIN plans pl ON pl.id = s.plan_id
  WHERE s.user_id = p_user_id AND s.status = 'active'
  ORDER BY s.created_at DESC
  LIMIT 1
  FOR UPDATE OF s;

  IF v_sub_id IS NULL THEN
    RAISE EXCEPTION 'no_active_subscription';
  END IF;

  IF NOT v_is_unlimited AND v_credits_remaining < p_credits_required THEN
    RAISE EXCEPTION 'insufficient_credits';
  END IF;

  -- Create the booking record
  INSERT INTO bookings (user_id, venue_id, status, credits_used)
  VALUES (p_user_id, p_venue_id, 'confirmed', p_credits_required)
  RETURNING id INTO v_booking_id;

  -- Deduct credits for metered plans
  IF NOT v_is_unlimited THEN
    UPDATE subscriptions
    SET credits_remaining = credits_remaining - p_credits_required
    WHERE id = v_sub_id;
  END IF;

  RETURN v_booking_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;
