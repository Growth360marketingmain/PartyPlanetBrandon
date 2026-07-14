## Diagnosis

I checked the DB directly against WooCommerce:

- Woo category **Women's Costumes** (id 1188) has **83 products**.
- Our DB has **0** products in category 1188 and `product_count = 0` on that row.
- Spot check: product 69676 "Adult's Womens Anime Cosplay Style Earrings" lives in Woo with categories `[1196 Accessories, 1171 Costumes, 1188 Womens Costumes]`, but our DB row has `category_ids = {15}` (Uncategorized) — a stale row from an old sync.
- `sync_state`: phase = `products`, page 80 of **2135**, `per_page = 5`. Every batch takes >9s (mostly serial variation fetches), so the auto-tuner keeps `per_page` pinned at the floor.

At ~80 products per 15-minute cron run vs ~10,675 total products, a full cycle would take ~30+ hours. That's why categories still look wrong even though webhooks are wired up — the last full cycle finished long ago on stale data, and no webhook fired for products whose categorization was fixed in Woo before the webhooks existed.

## Fix

Two-part plan: (1) make sync fast enough to actually finish, and (2) add a "catch stragglers" incremental mode so category re-assignments propagate quickly without waiting for a full cycle.

### 1. Speed up the full-cycle sync (`supabase/functions/woo-sync/index.ts`)

- Order products by `modified` desc when fetching from Woo (`orderby=modified&order=desc`), so recently edited items sync first — the womens-costumes fix propagates in the first few cron runs instead of at the end.
- Parallelize variation fetches within a batch (currently `Promise.all` over `batch.map`, but each variable product still does a sequential `fetchVariations`; add a concurrency cap of ~5 with `Promise.allSettled` so a slow variation doesn't stall the whole page).
- Raise `PER_PAGE_MAX` from 40 → 50 in `woo-sync-runner`, and relax `SLOW_MS` from 9s → 12s so per_page can actually grow past 5 once variation fetches are faster.

### 2. Add an incremental "modified-since" pass (`woo-sync` + `woo-sync-runner`)

- New kind: `kind=modified-since` that pulls `products?modified_after=<iso>&per_page=100&orderby=modified&order=desc` in a loop until the batch is empty or a soft deadline hits, upserting into `products` and refreshing `product_variations` for variables.
- Track the last successful modified-since timestamp in a new `sync_state` column `last_modified_sync_at` (added via migration).
- `woo-sync-runner` runs the modified-since pass at the start of every cron invocation *before* touching the paginated full cycle. This closes the gap when a webhook is briefly down or when categories get re-assigned in bulk in Woo.

### 3. One-shot repair for the current stale state

Kick a manual run with a widened `modified_after` (e.g. last 90 days) so all recently-touched products — including the womens-costumes members — repair immediately, then let the new steady-state incremental pass keep things fresh.

After the repair finishes, call `kind=recompute` so `woo_categories.product_count` / `descendant_product_count` reflect reality.

## Technical details

- Schema change: `ALTER TABLE public.sync_state ADD COLUMN last_modified_sync_at timestamptz;` (migration tool).
- `orderby=modified&order=desc` is a standard Woo REST param — safe with the existing gateway route.
- Variation-fetch concurrency: wrap the inner loop in a small `pLimit(5)`-style helper (inline, no new dep) so a single slow product can't dominate the 150s edge-function budget.
- Modified-since loop uses the same `mapProduct` + upsert path as `kind=products`, so no new normalization logic.
- `woo-webhook` already handles product/category deletes, so no change there.

## Out of scope

- No changes to the storefront UI or category display logic — the sidebar and category pages already read live DB counts correctly; they just have stale input.
- No change to the pg_cron cadence (stays at every 15 min).