# FitAccess

One membership. Every gym, studio, and fitness venue.

## Stack

- **Mobile** — React Native / Expo (iOS + Android)
- **Web** — React + Vite + Tailwind (partner dashboard + landing page)
- **Backend** — Supabase (Postgres, Auth, Edge Functions)
- **Payments** — Stripe Checkout

## Getting started

```sh
# Install dependencies
npm install

# Run the web app
npm run dev:web

# Run the mobile app
npm run dev:mobile
```

## Project structure

```
apps/
  mobile/   — Expo React Native app
  web/      — Partner dashboard + landing page
supabase/
  functions/  — Edge functions (Stripe checkout, QR validation)
  migrations/ — Database schema + seed data
```
