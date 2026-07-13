## Goal

Guarantee that what Woo says is always what your storefront shows — same products, same counts, same visibility — with three layers of coverage:

1. **On-demand audit page** for humans.
2. **Regression test suite** run before shipping changes.
3. **Continuous check** run automatically after every webhook and sync.

## 1. Woo vs Storefront audit page

New admin route: `/admin/woo-audit` (protected by `RequireAdmin`).

New edge function `woo-audit` (service-role, admin-only) that:
- Pulls the live Woo product ID list (paginated `/wp-json/wc/v3/products?status=publish&fields=id,categories,catalog_visibility,stock_status`).
- Loads the local `products` + `products_clean` mirror.
- Loads `woo_categories` with `descendant_product_count`.
- Runs the exact same visibility filter used by `products-list` (published + `catalog_visibility` in visible/catalog + not `outofstock` + not `hidden_from_filters`) against BOTH sides.
- Returns a JSON diff:
  - `missing_locally`: Woo IDs published but absent from our DB.
  - `extra_locally`: DB IDs no longer in Woo (should be pruned).
  - `visibility_mismatch`: products where Woo status ≠ local status.
  - `category_count_diff[]`: per top-level + child category
    - `woo_slug`, `menu_count` (stored `descendant_product_count`)
    - `shop_count` (live head-count from `v_storefront_products` with the same filters as `products-list`)
    - `woo_published_count` (from Woo API for that category)
    - `delta_menu_vs_shop`, `delta_shop_vs_woo`
  - `summary`: totals, timestamps, any recent sync error.

The `/admin/woo-audit` page renders:
- A header card: Woo total vs local total vs displayed total.
- A category table sortable by delta, with a red row when any delta ≠ 0.
- Two lists (collapsible) for `missing_locally` and `extra_locally` with a "Fix now" button that calls `woo-sync?kind=reconcile`.
- A "Re-run audit" button.

## 2. Regression test suite

Add Vitest + Playwright coverage.

### Vitest (fast, runs in CI on every push)
`src/__tests__/storefront-parity.test.ts` — hits the deployed `woo-audit` endpoint (using the anon key + the currently-logged-in admin session token stored in an `.env.test`) and asserts:
- `category_count_diff.every(d => d.delta_menu_vs_shop === 0)` — menu vs shop parity.
- `missing_locally.length === 0` and `extra_locally.length === 0`.
- For each top-level published category, `menu_count === shop_count`.

### Playwright (browser regression, run before releases)
`e2e/shop-parity.spec.ts`:
- For each top-level category, open the mega-menu dropdown and read the numeric badge on that item.
- Navigate to the corresponding `/shop/<slug>` page and read the `"Showing X of Y"` total.
- Assert `menu_badge === shop_total`.
- Sample 5 random products from Woo's live list and assert each renders on the correct category page.

## 3. Continuous consistency check

New edge function `parity-check`:
- Runs the same core diff as `woo-audit` but scoped to the categories affected by the trigger (or all when full-sync).
- Writes results to a new table `parity_checks(id, run_at, source, ok, discrepancies jsonb, elapsed_ms)`.
- If `ok === false`, calls `enqueue_email` to notify `OWNER_EMAIL` with a summary and links to the audit page.

Wire-in points (append, don't replace):
- `woo-webhook` — after the existing `recompute_category_counts()` call, fire-and-forget `parity-check` with the changed product/category IDs.
- `woo-sync` (`kind=reconcile` and `kind=products` completion) — same fire-and-forget.
- `pg_cron` — hourly `parity-check-scheduled` as belt-and-suspenders.

Admin surfacing: `/admin/woo-audit` shows the last 20 `parity_checks` rows with green/red status.

## Technical details

**New database objects (migration)**
- `parity_checks` table + RLS (admins read, service role write) + GRANTs.
- Helper SQL view `v_storefront_category_counts` returning the head-count per category using the same filter set as `products-list` — so both the audit function and the continuous check use one source of truth for the "shop" number.

**Edge function files**
- `supabase/functions/woo-audit/index.ts` (admin-triggered, full diff)
- `supabase/functions/parity-check/index.ts` (scoped/continuous)
- Both share a `_shared/parity.ts` module that owns the visibility filter and Woo pagination helpers so the tests, audit UI, and continuous check can never drift.

**Frontend**
- `src/pages/admin/WooAudit.tsx` + registered in `src/App.tsx`.
- Small `useParityAudit()` hook that calls the function and caches for 60s.
- Add link tile to the existing admin dashboard.

**Testing infra**
- Add Vitest config if not present (see setup instructions), add Playwright dev dep, add `playwright.config.ts` targeting `http://localhost:8080` and the Preview URL.

**Cron**
- One new pg_cron entry: `parity-check-hourly` at `7 * * * *`.

## Out of scope

- Rewriting the current sync/webhook logic (already verified healthy).
- Changing visibility rules (we mirror them, not decide them).
- Fixing the stale `email_queue_service_role_key` used by the nightly reconcile — separate small task; I'll flag it in the audit output but not touch it here.

## Rollback

Every piece is additive. To revert: delete `parity_checks`, drop the two edge functions, unschedule the cron, remove the `/admin/woo-audit` route and tests. No changes to existing sync/webhook code paths beyond the fire-and-forget trigger, which is wrapped in try/catch so it can never affect Woo → DB writes.
