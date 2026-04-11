-- Cancel a confirmed booking and refund the check-in credit.
-- Raises:
--   'booking_not_found'   — booking doesn't exist or doesn't belong to user
--   'already_checked_in'  — QR was already scanned; cannot cancel
--   'already_cancelled'   — already cancelled
CREATE OR REPLACE FUNCTION public.cancel_booking(
  p_user_id    UUID,
  p_booking_id UUID
)
RETURNS void AS $$
DECLARE
  v_credits_used INTEGER;
  v_status       TEXT;
  v_is_unlimited BOOLEAN;
BEGIN
  SELECT b.credits_used, b.status
    INTO v_credits_used, v_status
    FROM bookings b
   WHERE b.id = p_booking_id AND b.user_id = p_user_id;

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

  -- Check unlimited plan
  SELECT (pl.credits_per_month IS NULL)
    INTO v_is_unlimited
    FROM subscriptions s
    JOIN plans pl ON pl.id = s.plan_id
   WHERE s.user_id = p_user_id AND s.status = 'active'
   LIMIT 1;

  -- Refund credit for metered plans
  IF NOT COALESCE(v_is_unlimited, FALSE) AND v_credits_used > 0 THEN
    UPDATE subscriptions
       SET credits_remaining = credits_remaining + v_credits_used
     WHERE user_id = p_user_id AND status = 'active';
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;
