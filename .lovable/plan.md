## Problem 1 — Order emails stopped

Two independent bugs, both in `supabase/functions/woo-webhook/index.ts`:

1. **Owner emails go to a fake address.** Line 646 hardcodes `"owner@internal.local"` for `new-order-owner`, so you never receive them even when the webhook fires. Fix: read `OWNER_EMAIL` env var (already set in project secrets) and use it as the recipient. Skip send if it's missing.
2. **Customer emails never fire because the Woo webhook isn't delivering `order.updated`.** Recent edge-function logs show only one webhook hit in days (an `order.deleted`), while our `orders` table has multiple new/completed orders. Order status is instead being updated by `process-woo-finalization` (Stripe → Woo path), which does not send any transactional emails.

   Fix: add the same email-send logic to `process-woo-finalization` for the moment it flips a Woo order to `processing` (or `failed`). Send:
   - `order-confirmation` to the customer (idempotency key `order-confirmation-<orderId>`)
   - `new-order-owner` to `OWNER_EMAIL` (idempotency key `new-order-owner-<orderId>`)

   Because both `woo-webhook` and `process-woo-finalization` use the same idempotency keys, the customer never gets duplicate emails even if Woo eventually starts delivering webhooks again.

3. **Separately, investigate why Woo webhooks aren't arriving** — likely the webhook in WooCommerce Admin is disabled or its secret drifted. I'll surface a diagnostic in the response but the fix above makes emails work regardless.

## Problem 2 — Bouquet customizations missing on Woo order

`supabase/functions/create-pending-order/index.ts` builds `line_items` as bare `{ product_id, variation_id, quantity }` (line 159). The cart already carries the shopper's `customizations` array (topper, latex colors, weight, etc.), but we strip it before calling Woo, so WooCommerce Admin only shows "Bouquet #1".

Fix:
- Extend the `Line` type in `create-pending-order` to accept an optional `customizations: Array<{ label: string, value: string }>` (matching the shape produced by the customizer / stored in `CartItem.customizations`).
- When building each Woo line item, map those customizations into WooCommerce's per-line `meta_data`, e.g.:
  ```
  meta_data: customizations.map(c => ({ key: c.label, value: c.value }))
  ```
  Woo renders any non-underscore `meta_data` on the order screen and in the Woo confirmation email.
- On the frontend (`src/lib/woo/checkout.ts` where the payload is assembled — or `src/pages/Checkout.tsx` if that's where items are shaped), forward `item.customizations` into the request body.
- Same customizations will now also flow through into our `order-confirmation` email because `woo-webhook`/`process-woo-finalization` already extract non-underscore `meta_data` into `variantSummary` (lines 593–604).

## Files to change

- `supabase/functions/woo-webhook/index.ts` — replace hardcoded owner address with `OWNER_EMAIL`.
- `supabase/functions/process-woo-finalization/index.ts` — send `order-confirmation` + `new-order-owner` on successful Woo status flip (with idempotency keys matching woo-webhook's).
- `supabase/functions/create-pending-order/index.ts` — accept and forward per-line `customizations` as Woo `meta_data`.
- `src/lib/woo/checkout.ts` (or wherever the create-pending-order request body is built) — include `customizations` on each item.
- Deploy: `woo-webhook`, `process-woo-finalization`, `create-pending-order`.

## Not in scope

- Debugging WooCommerce webhook delivery itself (secret/status in Woo Admin) — I'll note what to check but the code changes make emails work without waiting on that.
- Any change to email templates; the existing `order-confirmation` template already renders `variantSummary` per line.
