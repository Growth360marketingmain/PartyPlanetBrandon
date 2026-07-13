## Goal

Four related payment reliability improvements:

1. Clearer, actionable failure/retry messaging in the Stripe checkout form.
2. Automatic branded order-confirmation and payment-failed emails.
3. Webhook validation ensuring Woo order status stays in sync with every Stripe outcome (succeeded / failed / canceled / refunded).
4. An end-to-end checkout regression test that verifies cart → order → webhook → fulfillment consistency.

---

## 1. Checkout failure & retry UX (`src/components/checkout/StripePaymentForm.tsx`)

Today a Stripe error just renders `confirmError.message` in a red box. Improvements:

- Classify the Stripe error `code` / `decline_code` into a friendly category:
  - `card_declined` (generic / `insufficient_funds` / `expired_card` / `incorrect_cvc` / `processing_error` / `authentication_required`) → specific human copy + "Try a different card" retry button.
  - `payment_intent_authentication_failure` → "3D Secure check didn't complete" + retry.
  - Network / `api_connection_error` / `api_error` → "We couldn't reach the payment network" + retry with exponential backoff hint.
  - Amount mismatch (409 from `confirm-order-payment`) → "Your card was charged but the order total changed. Please contact the store — don't retry." (do NOT show retry button).
  - Charged-but-not-finalized case (existing) → same non-retry copy, add store phone + order id.
- Add a **Retry payment** button that resets `error`, `processing`, and re-mounts `PaymentElement` cleanly (via a `key={retryCount}` bump on the inner form) so Stripe re-collects details without a full page reload.
- Persist the last failure reason to `sessionStorage` keyed by `orderId` so a refresh preserves context.
- Log the failure category + `paymentIntent.id` to the browser console and to a new `checkout_failure_log` table (see §3) for observability.

No changes to actual payment logic — only classification + UX.

## 2. Order confirmation & payment-failed emails

Woo already has "New order" + "Customer processing order" transactional emails, but they're triggered by Woo itself and can be inconsistent when we drive status changes via REST. Add a Lovable-owned layer on top so shoppers always get a branded receipt.

Prereqs (already in place): email infra + `notify.partyplanetbrandon.com` domain + `send-transactional-email`.

New templates under `supabase/functions/_shared/transactional-email-templates/`:

- `order-confirmation.tsx` — subject `"Order #{orderNumber} confirmed — Party Planet Brandon"`. Includes line items, subtotal, shipping, tax, total, fulfillment method (Local pickup at 939 Oakfield Dr, Brandon, FL 33511 / Shipping address), pickup instructions when applicable, and a note that all balloon sales are final.
- `payment-failed.tsx` — subject `"We couldn't process your payment for order #{orderNumber}"`. Explains the failure category, tells shopper the order is on hold, links back to checkout with the order id so they can retry.

Register both in `_shared/transactional-email-templates/registry.ts`.

Triggers:

- **Success:** `confirm-order-payment` and the `payment_intent.succeeded` branch of `payments-webhook` both enqueue `order-confirmation` after Woo update succeeds. Idempotency key: `order-confirm-<orderId>-<piId>` — dedupes when both paths fire for the same intent.
- **Failure:** the `failed` / `canceled` branches enqueue `payment-failed` with key `order-failed-<orderId>-<piId>`.

Fetch order line items + totals via `wooFetch(/orders/<id>)` inside the send trigger so the email always reflects the authoritative Woo totals (not the client cart snapshot).

Owner notification: also send a plain internal alert to `OWNER_EMAIL` on every failed payment with amount, order id, and failure reason. Key: `owner-failed-<orderId>-<piId>`.

## 3. Webhook validation & Woo status hardening

Current `payments-webhook` handles success/failure/cancel but has a few gaps:

- No handling for `charge.refunded`, `charge.dispute.created`, or `payment_intent.processing` (ACH pending). Add these:
  - `payment_intent.processing` → set Woo status to `on-hold` with meta `_pp_stripe_pending=true` (ACH clearing).
  - `charge.refunded` → set Woo status to `refunded`, store refund amount in meta.
  - `charge.dispute.created` → set Woo status to `on-hold`, add order note flagging chargeback.
- Add **event replay protection**: new table `stripe_webhook_events(id text pk = stripe event id, type text, received_at timestamptz, processed_at timestamptz, outcome text)`. Insert row before handling; skip if already `processed`. Prevents duplicate order-confirmation emails / status flips on Stripe retries.
- Add **status transition guard** in `markOrderPaid` / `markOrderFailed`: read current Woo status first; refuse to move `completed`/`refunded` back to `processing`/`failed`. Log the skip.
- Add **outcome logging** to a new `payment_events_log(id, woo_order_id, stripe_event_id, event_type, payment_intent_id, from_status, to_status, amount_cents, reason, created_at)` so admins can audit every status change.
- Extend `extractWooOrderId` to also read `obj?.charges?.data?.[0]?.payment_intent?.metadata` and, as a last resort, `stripe.paymentIntents.retrieve(obj.payment_intent)` metadata — Stripe's charge object sometimes omits it.

New admin route `/admin/payments-audit` lists recent `payment_events_log` rows with filters for status, order id, and outcome; makes webhook health visible.

## 4. End-to-end checkout regression test

Playwright spec `e2e/checkout-flow.spec.ts`:

1. Seed cart via UI: add one in-stock latex balloon and one mylar (non-inflated) product.
2. Go to `/checkout`, fill contact + address, choose **Local pickup**.
3. Snapshot the displayed **cart totals** (subtotal / shipping / tax / total).
4. Submit Stripe test card `4242 4242 4242 4242` via `PaymentElement` (iframe-safe fill using `page.frameLocator`).
5. Wait for redirect to `/order-confirmation?...`.
6. Read the created `orderId` from the URL, then via `supabase.functions.invoke("admin-fetch-order", { orderId })` (new small read-only helper — service-role authenticated) assert:
   - Woo order total === displayed checkout total (to the cent).
   - `status === "processing"`, `set_paid: true`, `transaction_id` starts with `pi_`.
   - `_pp_stripe_payment_ref` meta present.
7. Poll `payment_events_log` for a row with `event_type=payment_intent.succeeded` and matching `payment_intent_id` (proves webhook fired and was recorded).
8. Poll `email_send_log` for a `sent` (or `pending`) row with `template_name=order-confirmation` and matching `metadata.orderId`.

Second spec `e2e/checkout-decline.spec.ts` uses `4000 0000 0000 0002` and asserts:
- Order ends in `failed` status.
- `payment-failed` template shows up in `email_send_log`.
- UI displays the friendly declined-card message and a working Retry button.

Vitest companion `src/__tests__/webhook-status-map.test.ts`: unit tests the pure `mapStripeEventToWooStatus(event)` helper (extracted from `payments-webhook`) against fixtures for each event type incl. refund / dispute / processing / replay.

---

## Technical Details (for the technically inclined)

- **New tables (migration):**
  - `stripe_webhook_events` (idempotency ledger, service-role write, admin read).
  - `payment_events_log` (audit trail, service-role write, admin read).
  - `checkout_failure_log` (client-recorded failure categories, `insert` open to `anon` via edge function — never trust client-supplied auth data; log fields only).
  All with RLS + explicit GRANTs per project conventions.
- **New edge functions:**
  - `log-checkout-failure` (client → `checkout_failure_log`).
  - `admin-fetch-order` (test/admin only; verifies admin role via `has_role`).
- **Modified edge functions (redeploy):** `payments-webhook`, `confirm-order-payment`, `create-pending-order` (if we need to stamp `_pp_customer_email` for reliable email lookup).
- **Frontend:** `StripePaymentForm.tsx` (classification + retry), new `src/pages/admin/PaymentsAudit.tsx`, route wired in `App.tsx`.
- **Email templates + registry** as listed above.
- **Rollback:** all additive — drop the three tables, drop new edge functions, revert `StripePaymentForm.tsx`, remove template files + registry entries. Webhook handler changes are guarded by feature flag `PAYMENT_AUDIT_ENABLED` env var so they can be disabled without redeploy.

## Out of scope

- Rewriting the WooCommerce → Stripe checkout URL flow.
- Adding new payment methods (Apple Pay, Klarna, etc.).
- Changing tax/shipping calculation logic.
- Refund UI (only webhook-driven status sync is included).
