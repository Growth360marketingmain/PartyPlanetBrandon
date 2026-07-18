## Goal
Ensure every new paid order triggers (1) an owner alert email to `partyplanetbrandon@gmail.com` with full order + customization details, and (2) a Woo-independent backup record.

## Current state (verified)
- Owner email is already wired in both `process-woo-finalization` (Stripe path) and `woo-webhook` (Woo push path), sending template `new-order-owner` to `Deno.env.get("OWNER_EMAIL")` with items, customer info, customizations, totals, and fulfillment details. Shared idempotency key `new-order-owner-<orderId>` prevents duplicates.
- The `OWNER_EMAIL` secret already exists but the value needs to be set to `partyplanetbrandon@gmail.com`.
- Woo-independent backup already exists: every order is written to the Supabase `orders` table and is visible at Admin → Order Emails (`/admin/order-emails`), plus the `email_send_log` table records each owner alert send.

## Changes
1. Update the `OWNER_EMAIL` secret to `partyplanetbrandon@gmail.com` (via `set_secret` — fixed value, no user form needed).
2. Update the fallback address in `supabase/functions/_shared/transactional-email-templates/new-order-owner.tsx` (currently defaults to `info@partyplanetbrandon.com` if the env var is missing) to `partyplanetbrandon@gmail.com` so both paths agree.
3. Redeploy the affected edge functions: `send-transactional-email`, `process-woo-finalization`, `woo-webhook`.

## Not in scope
- Template redesign — the existing `new-order-owner` template already shows customer name/email/phone, all line items with customizations (`variantSummary`), pickup/delivery details, totals, and notes.
- Building a new backup surface — Admin → Order Emails already lists every order independent of Woo.
