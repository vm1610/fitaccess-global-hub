# FitAccess

An MVP of a single fitness membership for travellers: find gyms and studios near you, book a visit with credits, and check in with a QR code that the venue scans.

**Live web app:** https://fitaccess-global-hub-web-g8rq.vercel.app/ (landing page, partner sign-up form, partner dashboard)

The member experience (venue finder, booking, QR check-in) is in the Expo mobile app, which is not published to an app store. Run it locally with the steps below.

## Stack

- **Mobile:** React Native with Expo (Expo Router), TypeScript
- **Web:** React + Vite + TypeScript, Tailwind CSS, shadcn/ui, TanStack Query
- **Backend:** Supabase: PostgreSQL with row-level security, Supabase Auth, SQL functions, and Edge Functions (Deno, TypeScript)
- **Payments:** Stripe Checkout (subscriptions) and a Stripe webhook
- **Hosting:** Vercel (web)

## What it does

- **Find venues:** the mobile app lists active venues with category filters and text search, and shows the distance from your current location.
- **Venue detail:** a category photo, the weekly class schedule, and an "Open in Maps" button.
- **Plans:** three monthly plans (two credit-based, one unlimited). Choosing a plan opens Stripe Checkout through the `create-checkout` Edge Function.
- **Booking:** the `book_venue` SQL function takes only a venue id. It reads the caller from `auth.uid()` and the price from the venue row, locks the subscription row, creates the booking and deducts credits in one transaction. `cancel_booking` refunds credits if the booking hasn't been checked in.
- **QR check-in:** the app asks the server for a QR code (`issue_access_token`) that expires after 5 minutes; issuing a new one retires the old one. The venue scans it in the partner dashboard, and `validate-qr` calls the `check_in` SQL function as the signed-in partner. It confirms the partner runs that venue, locks the token so it can only be used once, then either checks in an existing booking (already paid, so no second charge) or charges a walk-in the venue's price.
- **Partner dashboard (web):** QR scanner and an activity log of recent bookings and check-ins, limited to the venues linked to the partner's account (`venue_partners`), behind Supabase email/password login.
- **Partner leads (web):** a public form for gyms to register interest.

## Architecture

- `apps/mobile`: the Expo app talks directly to Supabase with the public anon key. Clients can only read their own rows; every change to credits, bookings or QR codes goes through `SECURITY DEFINER` SQL functions that identify the caller from their JWT.
- `apps/web`: a Vite single-page app deployed on Vercel (`vercel.json` builds only `apps/web`).
- `supabase/migrations`: the schema (profiles, plans, subscriptions, venues, venue sessions, bookings, access tokens, partner leads), RLS policies, the booking/cancel SQL functions, and seed venue data.
- `supabase/functions`: three Deno Edge Functions: `create-checkout` (takes the user from their JWT, not the request body), `stripe-webhook` (verifies the Stripe signature, then creates or cancels subscriptions with the service-role key), and `validate-qr` (runs `check_in` as the calling partner).
- `supabase/tests`: SQL tests that run the migrations on plain PostgreSQL and exercise the rules above as the real `anon` and `authenticated` roles.
- Stripe is the source of truth for payment; the webhook writes the matching `subscriptions` row with the plan's monthly credits.

## Run it locally

Requirements: Node.js 18+, a Supabase project, and (for payments) a Stripe account in test mode.

```sh
npm install                      # installs the web workspace
cd apps/mobile && npm install    # the mobile app has its own dependencies
cd ../..

npm run dev:web                  # web app on http://localhost:8080
npm run dev:mobile               # Expo dev server; open in Expo Go or a simulator
```

The Supabase URL and anon key are set in `apps/mobile/lib/supabase.ts` and `apps/web/src/integrations/supabase/client.ts`. To point at your own project, replace them, then apply the schema:

```sh
supabase link --project-ref <your-project-ref>
supabase db push                                   # runs supabase/migrations
supabase secrets set --env-file supabase/functions/.env   # see .env.example
supabase functions deploy create-checkout
supabase functions deploy stripe-webhook --no-verify-jwt
supabase functions deploy validate-qr
```

See `STRIPE_SETUP.md` for creating the Stripe products and webhook.

To give a partner account access to a venue, add a row with the service role (SQL editor):

```sql
insert into venue_partners (user_id, venue_id) values ('<auth user id>', '<venue id>');
```

## Tests and CI

```sh
scripts/test-db.sh    # needs a local PostgreSQL 15+ (psql, createdb on PATH)
```

The script creates a throwaway database, applies a small Supabase stand-in (`supabase/tests/00_supabase_shim.sql`: the `auth` schema, `auth.uid()`, and the `anon`/`authenticated` roles), runs every migration, then runs 27 checks. They cover members trying to give themselves credits, booking or cancelling for someone else, forging QR codes, reusing a code, partners checking in at venues they don't run, double charging for pre-booked visits, and unlimited plans.

GitHub Actions (`.github/workflows/ci.yml`) runs these database tests against a Postgres 15 service container, plus type-checking, lint and build for the web app and type-checking for the mobile app, on every push and pull request.

## Known limitations

This is an MVP, not a production system.

- **Seed data only:** the venues and class schedules come from a seed migration for development and are not signed partner gyms.
- **Web member pages use sample data:** the member-facing web pages (studios, classes, QR codes, profile, plans) are scaffold pages with hard-coded sample data. The working member flow is in the mobile app.
- **Mobile app not released:** it isn't published to the App Store or Google Play, and the Stripe success URL is a `fitaccess://` deep link.
- **Partner onboarding is manual:** venue links are added with SQL; there's no self-serve partner sign-up or admin UI yet. Any signed-in account can open the dashboard page, but it only lists and checks in at venues that account is linked to.
- **Credits don't reset monthly yet:** the webhook sets credits when a subscription starts, but there's no handler for renewals (`invoice.paid`).
- **Edge Functions and UI aren't covered by automated tests;** the tests cover the database layer, where the money and access rules live.
