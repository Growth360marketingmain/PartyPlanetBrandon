
## What's actually broken (from the audit)

1. **`hidden_from_filters` column doesn't exist** on `products` or on `v_storefront_products`, but `products-list` filters on it. That's what's throwing `column p.hidden_from_filters does not exist` and driving 502s on the shop.
2. **Orphaned products in our DB**: `products` has ~12,254 rows, Woo returns ~6,996 publish. Roughly 5,000+ ghost rows that were never deleted when Woo removed them — they can leak into categories, counts, and search.
3. **Multiple sync paths write to `products`**: `woo-sync` (bulk), `woo-webhook` (live), `woo-refresh-product`, `woo-resync-product`, plus the `trg_products_auto_classify` trigger runs on every insert/update and re-derives attributes locally. This is the "other code messing things up" the user is worried about.
4. **Legacy mapping tables still present** even though the strict-Woo scope removed their usage: `product_category_assignments`, `category_slug_overrides`, `virtual_product_groups`, plus edge functions `classification-apply`, `virtual-groups`, `category-coverage-admin`. They're dead weight and re-introduce risk.
5. **Checkout + tax path is already Woo-authored** (`create-pending-order` posts to Woo and mirrors `order.total`, `total_tax`, `shipping_total`). Needs verification, not rework — plus small hardening around the recalc-down guard and pickup addresses.
6. **Node 20 deprecation warnings** on every function boot — cosmetic now, will break later.

## Plan

### 1. Fix the shop crash (root cause of the 502s)
- Add `hidden_from_filters BOOLEAN NOT NULL DEFAULT false` to `products` (this is the ONE admin-owned flag we keep — everything else comes from Woo).
- Rebuild `v_storefront_products` to expose `hidden_from_filters` so `products-list` and count queries stop erroring.
- Re-run `recompute_category_counts` and `refresh_category_coverage` (they already guard on `hidden_from_filters`).

### 2. Make Woo the ONLY writer of product data
- **Single ingestion path.** Keep `woo-webhook` (live changes) and `woo-sync` (nightly full sync + backfill). Delete `woo-refresh-product` and `woo-resync-product` so there are no ad-hoc mutators.
- **Deletion sync.** In `woo-sync`, after pulling the full Woo product list, delete any `products` row whose `woo_id` is not in Woo anymore. This removes the ~5k orphans and keeps counts honest.
- **Kill the local enrichment trigger.** Drop `trg_products_auto_classify` and the `classify_product` / `classify_all_products` functions. Any attribute we show must come from Woo fields, not local inference.
- **Remove dead admin/rewrite paths.** Delete edge functions `classification-apply`, `virtual-groups`, `category-coverage-admin`, `woo-refresh-product`, `woo-resync-product`, and any admin UI buttons that call them. Drop the unused tables (`product_category_assignments`, `category_slug_overrides`, `virtual_product_groups*`, `classification_*`, `normalization_*`, `value_approvals*`, `bouquet_*` if unused by UI) — I'll list them for approval before dropping.
- **Lock down writes at the DB.** Revoke INSERT/UPDATE/DELETE on `products` and `woo_categories` from `authenticated`; only `service_role` (edge functions running Woo sync) may write. Keep `hidden_from_filters` writable via a narrow admin RPC.

### 3. Categories: Woo REST + webhooks are the only source
- `woo-webhook` already handles `product.updated/created/deleted` and `product_category.*`. Verify all four topics are actually registered in Woo — if not, register them from `woo-webhooks-manage`.
- Products' `category_ids` / `category_slugs` are set only from the Woo payload (already the case after strict-Woo). Confirm no code path is still re-deriving them.
- Add a scheduled nightly `woo-sync` (pg_cron) so any missed webhook self-heals within 24 h.

### 4. Checkout & payments verification (already Woo-authored, harden + test)
- **Tax**: keep `woo-tax-preview` for the estimate, and keep `create-pending-order` mirroring Woo's `total_tax` verbatim. Add an assertion that `order.total_tax > 0` for FL destinations; if Woo returns $0 tax on a FL order, refuse to create the PaymentIntent and log a diagnostic so we catch Woo tax-rule regressions immediately instead of undercharging.
- **Pickup address**: confirm `create-pending-order` always sends the store address (939 Oakfield Dr, Brandon, FL 33511) as billing/shipping for pickup orders so Woo's FL rate matches. This is per memory rules.
- **Recalc-down guard**: already present (adds a reconciling fee_line). Add a test hook `woo-diag?scenario=tax_recalc` so we can smoke it.
- **Webhook**: `payments-webhook` already marks Woo orders paid on `payment_intent.succeeded`. Verify it also handles `payment_intent.payment_failed` → set Woo order status to `failed` (not just leave pending).
- **End-to-end Playwright test** using test card `4242…` to confirm: PaymentIntent created → paid via webhook → Woo order status flips to `processing` → confirmation page renders.

### 5. Runtime hygiene
- Bump `@supabase/supabase-js` imports in edge functions to a Node 22-compatible version (`npm:@supabase/supabase-js@2` with the latest patch) to silence the deprecation warnings before they become errors.
- Delete `deno.lock` if present in `supabase/functions/` to avoid the known edge-runtime lockfile issue.

### 6. Deliverables & order of operations
1. Migration: add `hidden_from_filters` column, rebuild view, drop classify trigger/functions, revoke write grants, add admin RPC.
2. Edit `woo-sync` to do deletion reconciliation + schedule nightly cron.
3. Delete legacy edge functions and (after user approval on the list) drop unused tables.
4. Harden `create-pending-order` (FL tax assertion, pickup address) and `payments-webhook` (failure handler).
5. Playwright E2E on checkout with a test card.
6. Report before/after: product count in DB vs Woo, category counts, sample checkout receipt totals matching Woo.

## Technical notes
- Cron entry uses `pg_cron` + `net.http_post` to invoke `woo-sync` at 03:00 America/New_York.
- `hidden_from_filters` stays on `products` (not a separate `product_admin_flags` table) so `v_storefront_products` doesn't need a join and the existing count functions keep working.
- No changes to `src/integrations/supabase/client.ts` or auto-generated types beyond what the migration triggers.
- Frontend impact is limited to removing admin buttons for the deleted functions; storefront pages unchanged.

## Confirm before I start
I'll list the exact legacy tables I want to drop in the first build message and wait for your OK before dropping them. Everything else in step 1–5 I'll implement directly.
