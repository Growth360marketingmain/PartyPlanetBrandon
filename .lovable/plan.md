# Checkout Policy Agreement (Return / Final-Sale Consent)

Goal: before a shopper can pay, they must explicitly check a box agreeing to the return and final-sale terms — and that acceptance is recorded so it can be produced as evidence in a card dispute.

## What the shopper sees

A required consent block in the last step of checkout, directly above the "Continue to payment" button:

- Checkbox: "I have read and agree to the Return & Refund Policy."
- Short summary right in the block, so nobody can claim they never saw it:
  - All balloon sales are final — no returns, refunds, or exchanges.
  - Custom/personalized items are final sale.
  - All other items may be returned within 10 days of pickup, delivery, or receipt, unused and in original packaging.
  - No local delivery for balloons; pickup or shipping only.
- Links to the full Returns & Refunds and Terms of Service pages (open in a new tab so the cart is never lost).
- If the cart contains final-sale items, the block also lists them by name: "These items in your order are final sale: …".
- "Continue to payment" stays disabled until the box is checked, with an inline message ("Please accept the return policy to continue") if they try.

## What gets recorded

On submit, the acceptance is captured as a timestamped record and attached to the order in three places:

1. **The order in the backend store** — order meta fields: accepted yes/no, exact UTC timestamp, policy version, and the exact wording the shopper agreed to. Also appended as a visible line in the order notes so it shows up when viewing the order.
2. **A consent log table in the database** — one row per accepted checkout: order id/reference, email, name, policy version, agreement text, accepted-at timestamp, cart snapshot of final-sale items, and user agent. This is the dispute-evidence record and is admin-read-only.
3. **The confirmation email** — a short "Policy accepted on <date/time>" line, so the shopper has their own copy.

Server-side the order creation refuses to proceed if the acceptance flag is missing, so the checkbox cannot be bypassed by manipulating the page.

## Technical details

- `src/lib/checkout/policy-consent.ts` (new): `POLICY_VERSION` constant plus the canonical agreement text, so the frontend, the order meta, and the email all use one identical string. Bumping the version when the wording changes keeps older records accurate.
- `src/components/checkout/PolicyAgreement.tsx` (new): checkbox + summary + links; controlled by state in `src/pages/Checkout.tsx`.
- `src/pages/Checkout.tsx`: new `policyAccepted` state, added to the submit-disabled condition alongside the existing `hasBlockingItems` guard; sends `policyConsent: { accepted, version, text, acceptedAt, userAgent }` in the `create-pending-order` call.
- `supabase/functions/create-pending-order/index.ts`: validate `policyConsent.accepted === true` (400 otherwise); push `pp_policy_accepted`, `pp_policy_accepted_at`, `pp_policy_version`, `pp_policy_text` into the existing `meta_data` array; prepend an acceptance line to `customer_note`; insert the consent row.
- New migration: `public.checkout_policy_consents` with grants (`INSERT`/`SELECT` for `service_role`, admin-only `SELECT` via the existing `has_role` function, no `anon` access), RLS enabled, deny-by-default for `anon`/`authenticated` writes.
- Order confirmation email template (`OrderBlocks`/transactional order email): one-line acceptance stamp.
- Also surfaces the accepted stamp in the admin order view helper (`admin-fetch-order`) so it is visible without querying the table.

## Out of scope

No change to the actual return rules, no re-consent flow for existing orders, no PDF/signature capture.
