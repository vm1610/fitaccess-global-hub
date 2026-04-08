# Stripe Setup Guide

Follow these steps to connect Stripe to FitAccess and enable real subscription payments.

---

## 1. Create a Stripe account

Go to [stripe.com](https://stripe.com) and sign up (or log in).

Make sure you are in **Test mode** (toggle in the top-right of the dashboard) while setting up.

---

## 2. Create products and prices

In the Stripe dashboard, go to **Products** and create 3 products matching the FitAccess plans:

| Product name | Price     | Billing interval |
|-------------|-----------|-----------------|
| Starter     | $19.00    | Monthly         |
| Explorer    | $39.00    | Monthly         |
| Unlimited   | $79.00    | Monthly         |

For each product, create a **recurring price** (not one-time). Copy the **Price ID** — it starts with `price_`.

---

## 3. Update the plans table in Supabase

Open the Supabase SQL editor for your project and run:

```sql
UPDATE plans SET stripe_price_id = 'price_STARTER_ID_HERE'  WHERE slug = 'starter';
UPDATE plans SET stripe_price_id = 'price_EXPLORER_ID_HERE' WHERE slug = 'explorer';
UPDATE plans SET stripe_price_id = 'price_UNLIMITED_ID_HERE' WHERE slug = 'unlimited';
```

Replace `price_STARTER_ID_HERE`, `price_EXPLORER_ID_HERE`, and `price_UNLIMITED_ID_HERE` with the actual IDs from step 2.

---

## 4. Add environment variables to Supabase Edge Functions

In the Supabase dashboard, go to **Project Settings → Edge Functions → Secrets** and add:

| Secret name              | Value                                  |
|--------------------------|----------------------------------------|
| `STRIPE_SECRET_KEY`      | Your Stripe secret key (`sk_test_...`) |
| `STRIPE_WEBHOOK_SECRET`  | Your Stripe webhook signing secret (see step 5) |

---

## 5. Set up the Stripe webhook

1. In the Stripe dashboard, go to **Developers → Webhooks → Add endpoint**.
2. Set the endpoint URL to your deployed Supabase edge function URL:
   ```
   https://<YOUR_PROJECT_REF>.supabase.co/functions/v1/stripe-webhook
   ```
3. Select the following events to listen for:
   - `checkout.session.completed`
   - `customer.subscription.deleted`
   - `invoice.payment_failed`
4. After creating the webhook, copy the **Signing secret** (`whsec_...`) and add it as `STRIPE_WEBHOOK_SECRET` in step 4.

---

## 6. Deploy the updated edge functions

From the repo root, deploy both edge functions:

```bash
npx supabase functions deploy create-checkout
npx supabase functions deploy stripe-webhook
```

---

## 7. Test the flow

1. Open the app and tap **Manage Plan** on the Profile tab.
2. Select a plan and tap **Get Started**.
3. Complete checkout using Stripe's test card: `4242 4242 4242 4242`, any future expiry, any CVC.
4. After payment, you should be redirected back to the app and see "Subscription activated!".
5. Check the `subscriptions` table in Supabase — a row with `status = 'active'` should appear.

---

## Going live

When ready for production:

1. Switch Stripe to **Live mode**.
2. Repeat steps 2–5 using live credentials.
3. Update `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` to live values in Supabase.
4. Redeploy edge functions.
