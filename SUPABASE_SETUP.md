# Thinpandam — Order Tracking + Razorpay Setup Guide

The storefront stays on GitHub Pages (free). Orders, tracking and payment verification use a
**Supabase free-tier** project (Postgres + Edge Functions). Razorpay charges only per transaction.

## How it works

```
Customer → Cart → Checkout (Razorpay modal OR manual UPI scan + WhatsApp)
              │                              │
              ▼                              ▼
   Edge Function create-order  →  order row in Supabase (status "created")
              │
              ▼
   Razorpay Checkout → verify-payment (HMAC sig) → webhook payment.captured → "paid"
              │
              ▼
   Seller Dashboard (#/admin) advances  paid → confirmed → dispatched → delivered
              │
              ▼
   Customer tracks anytime (#/track) with Order ID + phone → timeline of statuses
```

- GitHub Pages hosts the app → **$0**
- Supabase free tier: 500 MB DB, 500K edge-function calls/mo, 5 GB egress → **$0**
- Razorpay: setup/KYC free; you pay only Razorpay's per-transaction fee

---

## 1. Create the Supabase project

1. Sign up at https://supabase.com (free plan, no credit card).
2. Create a project. Copy the **Project URL** and the **anon public key** from
   `Settings → API`.

## 2. Run the database migration

Two options (choose one):

**Option A — SQL editor (simplest):**
1. Open your project → `SQL Editor` → `New query`.
2. Paste the full contents of `supabase/migrations/0001_init.sql`.
3. Run it.

**Option B — Supabase CLI:**
```bash
npm install -g supabase
supabase login
supabase link --project-ref <your-project-ref>
supabase db push
```

## 3. Install the Supabase CLI + deploy Edge Functions

```bash
npm install -g supabase
supabase login
supabase link --project-ref <your-project-ref>

# Set secrets (RAZORPAY_KEY_SECRET & RAZORPAY_WEBHOOK_SECRET are private; key ID is public)
supabase secrets set RAZORPAY_KEY_ID=rzp_live_xxxxxxxx
supabase secrets set RAZORPAY_KEY_SECRET=your_key_secret
supabase secrets set RAZORPAY_WEBHOOK_SECRET=a_random_string_at_least_32_chars
supabase secrets set SETUP_SECRET=a_secret_used_once_to_set_the_admin_passcode

supabase functions deploy create-order
supabase functions deploy verify-payment
supabase functions deploy razorpay-webhook
supabase functions deploy get-order
supabase functions deploy admin-setup
supabase functions deploy admin-login
supabase functions deploy admin-orders
supabase functions deploy admin-update-status
```

Your edge-function URL pattern:
`https://<project-ref>.supabase.co/functions/v1/<function-name>`

## 4. Set the seller admin passcode (one-time)

```bash
curl -X POST \
  -H "Content-Type: application/json" \
  -d '{"passcode":"your-secret-passcode","setupSecret":"SETUP_SECRET"}' \
  https://<project-ref>.supabase.co/functions/v1/admin-setup
```
The dashboard lives at `https://madhancn0.github.io/thinpandam/#/admin`.

## 5. Configure Razorpay webhooks

1. Razorpay Dashboard → `Settings → Webhooks → Add New Webhook`.
2. URL: `https://<project-ref>.supabase.co/functions/v1/razorpay-webhook`
3. Events: `payment.captured`, `payment.failed` (add `refund.processed` if you refund later).
4. Set a **Webhook Secret** equal to `RAZORPAY_WEBHOOK_SECRET` above (min 32 chars).
5. Configure in **both** Test mode and Live mode.
6. Use the dashboard's **"Test webhook"** button to verify it returns 200.

## 5b. Automatic email notifications (free)

Orders are emailed automatically when payment is received and on every status change
(confirmed / dispatched / delivered / cancelled). Uses a free email provider — no custom domain
needed, just verify a single sender email. Pick one:

- **SendGrid** (recommended): https://sendgrid.com free plan → 100 emails/day.
  Dashboard → `Settings → Sender Authentication` → verify your sender email (Single Sender).
  Create an API key (`Settings → API Keys`).
- **Brevo**: https://brevo.com free plan → 300 emails/day. Verify a sender email
  (`Senders` tab), generate an SMTP/API key in Your API keys.

Set these Supabase secrets:

```bash
supabase secrets set EMAIL_PROVIDER=sendgrid   # or brevo
supabase secrets set EMAIL_API_KEY=your_provider_api_key
supabase secrets set EMAIL_FROM=you@your-verified-sender.com
supabase secrets set SELLER_EMAIL=you@gmail.com   # optional: copy of every new paid order
supabase secrets set SITE_URL=https://madhancn0.github.io/thinpandam
```

Customers without an email simply don't get emails (WhatsApp deep-links still work). Undefined
email vars are safe — the function skips silently.

## 6. Connect the frontend to your project

`src/config/supabase.ts` reads `VITE_*` env vars and falls back to placeholders.

**Local dev:**
```bash
Copy-Item .env.example .env
# edit .env with real values
npm run dev
```

**GitHub Pages (recommended):** add these repository secrets so the build injects them —
Dashboard → Settings → Secrets and variables → Actions:
- `VITE_SUPABASE_URL` = `https://<project-ref>.supabase.co`
- `VITE_SUPABASE_ANON_KEY` = anon key from Settings → API
- `VITE_RAZORPAY_KEY_ID` = `rzp_live_xxxxxxxx` (public)

The `.github/workflows/deploy.yml` build step already passes these into the Vite build.

> All three values are **public-safe** (anon key and key ID are meant for the browser).
> `RAZORPAY_KEY_SECRET` and `RAZORPAY_WEBHOOK_SECRET` must **never** be put in the frontend.

## 7. Test end-to-end (Razorpay test mode)

1. Use **test keys** (`rzp_test_…`) while testing.
2. Place an order → pay with a Razorpay test card/UPI.
3. Check the order appears in `#/admin`.
4. Advance the status and confirm it shows in `#/track` (Order ID + phone).

## 8. Keeping the free Supabase project alive

Free projects pause after **7 days without API requests**. The included workflow
`.github/workflows/keep-alive.yml` pings `get-order` daily. Add one repo secret:
- `SUPABASE_FUNCTIONS_URL` = `https://<project-ref>.supabase.co/functions/v1`

## Troubleshooting

| Symptom | Check |
|---|---|
| Checkout says gateway not configured | `VITE_RAZORPAY_KEY_ID` not set / secrets not on repo |
| `create-order` 500 | `RAZORPAY_KEY_ID`/`RAZORPAY_KEY_SECRET` not set via `supabase secrets set` |
| Order saved but never becomes "paid" | Razorpay webhook URL/secret mismatch; verify via the dashboard "Test webhook" button |
| `get-order` returns 404 for a real order | Phone must exactly match the checkout phone |
| `#/admin` login fails | Run `admin-setup` (step 4) with the `SETUP_SECRET` |
| Webhook HTTP 400 | Signature mismatch — webhook secret must match `RAZORPAY_WEBHOOK_SECRET` exactly |