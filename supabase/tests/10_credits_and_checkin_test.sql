-- Tests for booking, cancelling, QR tokens and check-in, run as the same
-- database roles the mobile app and partner dashboard use.
\set QUIET on
\o /dev/null
SET client_min_messages = warning;

-- ── Test helpers ────────────────────────────────────────────────────────────
CREATE SCHEMA tests;
GRANT USAGE ON SCHEMA tests TO authenticated, anon;

CREATE FUNCTION tests.ok(cond BOOLEAN, name TEXT) RETURNS void
LANGUAGE plpgsql AS $$
BEGIN
  IF cond IS NOT TRUE THEN
    RAISE EXCEPTION 'FAIL: %', name;
  END IF;
  RAISE NOTICE 'ok - %', name;
END $$;

-- Runs sql and passes only if it raises an error whose message contains expected.
CREATE FUNCTION tests.throws(sql TEXT, expected TEXT, name TEXT) RETURNS void
LANGUAGE plpgsql AS $$
BEGIN
  BEGIN
    EXECUTE sql;
  EXCEPTION WHEN OTHERS THEN
    IF position(expected IN SQLERRM) > 0 THEN
      RAISE NOTICE 'ok - %', name;
      RETURN;
    END IF;
    RAISE EXCEPTION 'FAIL: % (expected "%", got "%")', name, expected, SQLERRM;
  END;
  RAISE EXCEPTION 'FAIL: % (expected error "%", none raised)', name, expected;
END $$;

CREATE FUNCTION tests.as_user(uid UUID) RETURNS void
LANGUAGE sql AS $$ SELECT set_config('request.jwt.claim.sub', uid::text, false) $$;

GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA tests TO authenticated, anon;
SET client_min_messages = notice;

-- ── Fixtures (as the database owner, like the service role) ─────────────────
INSERT INTO auth.users (id, email, raw_user_meta_data) VALUES
  ('00000000-0000-0000-0000-00000000000a', 'alice@test', '{"full_name":"Alice"}'),
  ('00000000-0000-0000-0000-00000000000b', 'bob@test',   '{"full_name":"Bob"}'),
  ('00000000-0000-0000-0000-00000000000c', 'pat@test',   '{"full_name":"Pat Partner"}'),
  ('00000000-0000-0000-0000-00000000000d', 'una@test',   '{"full_name":"Una"}');

INSERT INTO plans (id, name, slug, price_monthly, credits_per_month) VALUES
  ('10000000-0000-0000-0000-000000000001', 'Starter',   'test-starter',    1900, 8),
  ('10000000-0000-0000-0000-000000000002', 'Unlimited', 'test-unlimited',  7900, NULL);

INSERT INTO venues (id, name, category, city, credits_required) VALUES
  ('20000000-0000-0000-0000-000000000001', 'Test Gym',    'gym',  'St. John''s', 2),
  ('20000000-0000-0000-0000-000000000002', 'Other Studio', 'yoga', 'Halifax',     1);

-- Alice and Bob on Starter with 5 credits; Una unlimited.
INSERT INTO subscriptions (user_id, plan_id, credits_remaining) VALUES
  ('00000000-0000-0000-0000-00000000000a', '10000000-0000-0000-0000-000000000001', 5),
  ('00000000-0000-0000-0000-00000000000b', '10000000-0000-0000-0000-000000000001', 5),
  ('00000000-0000-0000-0000-00000000000d', '10000000-0000-0000-0000-000000000002', 0);

-- Pat runs Test Gym only.
INSERT INTO venue_partners (user_id, venue_id) VALUES
  ('00000000-0000-0000-0000-00000000000c', '20000000-0000-0000-0000-000000000001');

CREATE FUNCTION tests.credits(uid UUID) RETURNS INTEGER
LANGUAGE sql SECURITY DEFINER AS $$
  SELECT credits_remaining FROM subscriptions WHERE user_id = uid AND status = 'active'
$$;
GRANT EXECUTE ON FUNCTION tests.credits(UUID) TO authenticated;

-- ── Members can't write their own billing state ─────────────────────────────
SET ROLE authenticated;
SELECT tests.as_user('00000000-0000-0000-0000-00000000000a');

SELECT tests.throws(
  $$INSERT INTO subscriptions (user_id, plan_id, credits_remaining)
    VALUES ('00000000-0000-0000-0000-00000000000a', '10000000-0000-0000-0000-000000000002', 999)$$,
  'row-level security', 'member cannot insert a subscription');

UPDATE subscriptions SET credits_remaining = 999
 WHERE user_id = '00000000-0000-0000-0000-00000000000a';
SELECT tests.ok(tests.credits('00000000-0000-0000-0000-00000000000a') = 5,
  'member cannot update their own credits');

SELECT tests.throws(
  $$INSERT INTO bookings (user_id, venue_id, status, credits_used)
    VALUES ('00000000-0000-0000-0000-00000000000a', '20000000-0000-0000-0000-000000000001', 'checked_in', 0)$$,
  'row-level security', 'member cannot insert a booking directly');

SELECT tests.throws(
  $$INSERT INTO access_tokens (user_id, token, expires_at)
    VALUES ('00000000-0000-0000-0000-00000000000a', 'FA-FORGED', now() + interval '1 hour')$$,
  'row-level security', 'member cannot mint their own QR token');

SELECT tests.throws(
  $$UPDATE profiles SET stripe_customer_id = 'cus_x' WHERE id = auth.uid()$$,
  'permission denied', 'member cannot change billing fields on their profile');

UPDATE profiles SET full_name = 'Alice A.' WHERE id = auth.uid();
SELECT tests.ok((SELECT full_name FROM profiles WHERE id = auth.uid()) = 'Alice A.',
  'member can still edit their display name');

SELECT tests.throws(
  $$SELECT book_venue('00000000-0000-0000-0000-00000000000b'::uuid,
                      '20000000-0000-0000-0000-000000000001'::uuid, 0)$$,
  'does not exist', 'old book_venue(user_id, venue_id, credits) signature is gone');

-- ── Booking and cancelling ──────────────────────────────────────────────────
SELECT book_venue('20000000-0000-0000-0000-000000000001') AS alice_booking \gset
SELECT tests.ok(tests.credits('00000000-0000-0000-0000-00000000000a') = 3,
  'booking charges the venue''s price (2), not a client-supplied amount');

SELECT tests.throws($$SELECT book_venue('20000000-0000-0000-0000-000000000001')$$,
  'already_booked', 'cannot hold two open bookings at the same venue');

SELECT tests.as_user('00000000-0000-0000-0000-00000000000b');
SELECT tests.ok((SELECT count(*) FROM bookings) = 0,
  'a member cannot see other members'' bookings');
SELECT tests.throws(format('SELECT cancel_booking(%L)', :'alice_booking'),
  'booking_not_found', 'a member cannot cancel someone else''s booking');

SELECT tests.as_user('00000000-0000-0000-0000-00000000000a');
SELECT cancel_booking(:'alice_booking');
SELECT tests.ok(tests.credits('00000000-0000-0000-0000-00000000000a') = 5,
  'cancelling refunds the credits');
SELECT tests.throws(format('SELECT cancel_booking(%L)', :'alice_booking'),
  'already_cancelled', 'a booking can''t be cancelled twice');

-- ── QR tokens ───────────────────────────────────────────────────────────────
SELECT token AS first_token FROM issue_access_token() \gset
SELECT token AS alice_token FROM issue_access_token() \gset
SELECT tests.ok(:'first_token' <> :'alice_token' AND length(:'alice_token') = 67,
  'tokens are server-generated and unique');
SELECT tests.ok(
  (SELECT count(*) FROM access_tokens WHERE used_at IS NULL AND expires_at > now()) = 1,
  'issuing a new code retires the previous one');

-- ── Check-in ────────────────────────────────────────────────────────────────
SELECT tests.as_user('00000000-0000-0000-0000-00000000000b');
SELECT tests.throws(
  format('SELECT * FROM check_in(%L, %L)', :'alice_token', '20000000-0000-0000-0000-000000000001'),
  'not_venue_partner', 'a regular member cannot check people in');

SELECT tests.as_user('00000000-0000-0000-0000-00000000000c');
SELECT tests.throws(
  format('SELECT * FROM check_in(%L, %L)', :'alice_token', '20000000-0000-0000-0000-000000000002'),
  'not_venue_partner', 'a partner cannot check in at a venue they don''t run');
SELECT tests.throws(
  format('SELECT * FROM check_in(%L, %L)', :'first_token', '20000000-0000-0000-0000-000000000001'),
  'invalid_token', 'a retired code is rejected');

-- Walk-in: no booking, so the venue price is charged at the door.
SELECT * FROM check_in(:'alice_token', '20000000-0000-0000-0000-000000000001') \gset walkin_
SELECT tests.ok(:'walkin_user_name' = 'Alice A.' AND :'walkin_was_prebooked' = 'f'
                AND :'walkin_credits_remaining' = '3',
  'walk-in check-in charges the venue price once');
SELECT tests.throws(
  format('SELECT * FROM check_in(%L, %L)', :'alice_token', '20000000-0000-0000-0000-000000000001'),
  'invalid_token', 'a code can only be used once');

-- Pre-booked: already paid at booking, so check-in must not charge again.
SELECT tests.as_user('00000000-0000-0000-0000-00000000000b');
SELECT book_venue('20000000-0000-0000-0000-000000000001') AS bob_booking \gset
SELECT token AS bob_token FROM issue_access_token() \gset
SELECT tests.as_user('00000000-0000-0000-0000-00000000000c');
SELECT * FROM check_in(:'bob_token', '20000000-0000-0000-0000-000000000001') \gset pre_
SELECT tests.ok(:'pre_was_prebooked' = 't' AND :'pre_booking_id' = :'bob_booking'
                AND tests.credits('00000000-0000-0000-0000-00000000000b') = 3,
  'checking in a booked visit does not charge twice');

SELECT tests.ok(
  (SELECT count(*) FROM bookings WHERE venue_id = '20000000-0000-0000-0000-000000000001') = 3  -- incl. Alice's cancelled one
  AND (SELECT count(*) FROM profiles WHERE full_name IN ('Alice A.', 'Bob')) = 2,
  'a partner sees bookings and member names for their venue');

SELECT tests.as_user('00000000-0000-0000-0000-00000000000b');
SELECT tests.throws(format('SELECT cancel_booking(%L)', :'bob_booking'),
  'already_checked_in', 'a checked-in visit can''t be cancelled for a refund');

-- Running out of credits.
SELECT tests.as_user('00000000-0000-0000-0000-00000000000b');
SELECT book_venue('20000000-0000-0000-0000-000000000002');  -- 3 -> 2
SELECT tests.as_user('00000000-0000-0000-0000-00000000000a');
SELECT book_venue('20000000-0000-0000-0000-000000000002');  -- 3 -> 2
SELECT token AS a2 FROM issue_access_token() \gset
RESET ROLE;
UPDATE subscriptions SET credits_remaining = 1 WHERE user_id = '00000000-0000-0000-0000-00000000000a';
SET ROLE authenticated;
SELECT tests.as_user('00000000-0000-0000-0000-00000000000c');
SELECT tests.throws(
  format('SELECT * FROM check_in(%L, %L)', :'a2', '20000000-0000-0000-0000-000000000001'),
  'insufficient_credits', 'walk-in is refused without enough credits');

-- Unlimited plan: never charged.
SELECT tests.as_user('00000000-0000-0000-0000-00000000000d');
SELECT book_venue('20000000-0000-0000-0000-000000000001');
SELECT token AS una_token FROM issue_access_token() \gset
SELECT tests.as_user('00000000-0000-0000-0000-00000000000c');
SELECT (credits_remaining IS NULL) AS una_unlimited
  FROM check_in(:'una_token', '20000000-0000-0000-0000-000000000001') \gset
SELECT tests.ok(:'una_unlimited' AND tests.credits('00000000-0000-0000-0000-00000000000d') = 0,
  'unlimited members are never charged');

-- ── Anonymous callers ───────────────────────────────────────────────────────
RESET ROLE;
SET ROLE anon;
SELECT set_config('request.jwt.claim.sub', '', false);
SELECT tests.throws($$SELECT book_venue('20000000-0000-0000-0000-000000000001')$$,
  'permission denied', 'anonymous users cannot book');
SELECT tests.throws($$SELECT * FROM issue_access_token()$$,
  'permission denied', 'anonymous users cannot get QR codes');
RESET ROLE;

\echo 'all tests passed'
