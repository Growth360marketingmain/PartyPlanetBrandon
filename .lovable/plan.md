## Goal
Complete checkout on `partyplanetbrandon.com` using Stripe Elements. WooCommerce remains the system of record for inventory/fulfillment — orders are pushed to Woo, but payment happens on this site and the shopper never leaves.

## Current state
The backend for on-site Stripe checkout already exists but is NOT wired into the UI:

- `create-pending-order` — creates a Woo order (status: pending) + a Stripe PaymentIntent, returns `clientSecret`.
- `confirm-order-payment` + `process-woo-finalization` — mark the Woo order paid asynchronously (queue + cron safety net).
- `StripePaymentForm.tsx` — Stripe Elements card form with proper error handling, 3DS support, timeout guard, and background finalization.

The problem: `src/pages/Checkout.tsx` still redirects to the WooCommerce checkout URL (`resolveWooCheckoutUrl` + `window.location.assign`). The Stripe path is dead code.

The "taking way too long / couldn't reach payment network" symptom stems from two issues:
1. Sequential stock validation in `create-pending-order` (one Woo REST call per line item — can total 10–20s on 3+ items).
2. Woo order creation and Stripe PaymentIntent creation run serially — the shopper waits for both before seeing a card form.

## What to build

### 1. Wire the on-site Stripe flow into Checkout.tsx
Replace the "redirect to Woo checkout" branch of `handleSubmit` with:

1. Call `create-pending-order` with cart + shipping + `payment: { environment, returnUrl }`. Returns `orderId`, `clientSecret`, `returnUrl`.
2. Render `<StripePaymentForm>` in a new "Payment" step of the stepper (component already exists, no new UI code).
3. On success, `StripePaymentForm` already redirects to `returnUrl` (order confirmation page) and enqueues Woo finalization in the background.

Keep the existing form/validation/reservation logic — only the final submit branch changes.

### 2. Speed up `create-pending-order` (fix the timeouts)
- Parallelize stock validation with `Promise.all` (biggest win — cuts 10–20s down to ~2s).
- Create Stripe PaymentIntent in parallel with the local-mirror upsert (they don't depend on each other).
- Add a 15s hard timeout wrapping the Woo order POST so the shopper gets a clear error instead of a hung request.

### 3. Fallback + safety
- If `create-pending-order` fails, show an inline error with "call the store" fallback (already the pattern elsewhere).
- Keep `withCheckoutTimeout` wrapper around the create call (already exists in Checkout.tsx).
- Leave `resolveWooCheckoutUrl` and `woo-checkout-url` in place unused for one release cycle in case we need to fall back.

## Files to change
- `src/pages/Checkout.tsx` — swap the final submit branch to call `create-pending-order` and render `StripePaymentForm` inline as a new step.
- `supabase/functions/create-pending-order/index.ts` — parallelize stock checks, add timeout on Woo POST.
- No changes needed to: `StripePaymentForm.tsx`, `confirm-order-payment`, `process-woo-finalization`, webhook, `_shared/stripe.ts`.

## What stays the same
- Cart, fulfillment, delivery quote/reserve, coupon, tax preview — no changes.
- WooCommerce still holds inventory and receives every order as `pending` → auto-marked `processing` when payment webhook lands.
- Order confirmation page (`/order-confirmation?woo=<id>`) unchanged.

## Not doing
- No WooCommerce Store API rewrite (Option 2 from earlier — the on-site Stripe path is already 90% built, faster to finish).
- No Stripe Checkout hosted redirect (defeats the "stay on our domain" requirement).
- No changes to product/cart pages.

## Rollout
Ship in one change. Sandbox test with 4242 4242 4242 4242, verify (a) order appears in Woo as `pending`, (b) webhook marks it `processing`, (c) shopper lands on order confirmation.
