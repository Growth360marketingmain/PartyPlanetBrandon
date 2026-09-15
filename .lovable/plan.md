# Stop the shop grid from going empty

## What's confirmed

Two of the three reported issues are already fixed in this pass:

- Filter option names no longer lose their last letter — "Christmas", "Star Wars" and "Jumbo Plus" show correctly. A plural is only merged into its singular when both spellings genuinely exist in the catalog.
- Search filters now come from the same smart search that produces the results, so a misspelled term like "hallowen" shows real filters and counts that match what's on screen. Each filter change on search is also a much smaller request now.

The third issue is real but the fix touches the database, so it needs your approval.

Between 05:04 and 05:08 UTC on 15 Sep, the product listing service failed 7 times in a row on the plain default views (the home and shop grids, no search or filters). Shoppers saw an empty store with "Product data is temporarily unavailable".

Cause: the product list is read from a stacked live view that joins products, variations, images and the cleaned-data table, then sorts the whole 6,600-product set to return 12 items. Warm, that takes ~90ms; when the small database instance is busy or the cache is cold, it blows past the 8-second limit and the page gives up. The current retry uses the same budget, and the stale-copy fallback only helps if that exact view was served recently.

## The fix

1. **Precomputed storefront table.** Build a flattened, indexed snapshot table of the storefront product list (same rows and visibility rules the view produces today), refreshed by the existing sync jobs and after each product change. Reads become a simple indexed table scan instead of a multi-table join and sort.
2. **Read from the snapshot** in the product listing service, with the current live view kept as an automatic fallback if the snapshot is missing or stale, so nothing breaks during rollout.
3. **Warm the default views** on a short schedule (home "popular" and shop "featured", page 1) so the most-visited pages always have a fresh cached copy.
4. **Longer grace on failure**: widen the stale-copy window and give the single retry a fresh budget, so a slow moment never shows an empty grid.

## Technical detail

- New `public.storefront_products` table mirroring `v_storefront_products` output, with indexes on `(featured, stock_status, date_created)`, `total_sales`, `price`, `name`, `date_modified`, GIN on `category_slugs` / `derived_category_slugs`, plus the `clean_*` filter columns. GRANTs for `anon`/`authenticated` (read) and `service_role`.
- Refresh function `refresh_storefront_products()` (full and per-`woo_id` incremental), called from `woo-sync` normalize passes and the Woo webhook path.
- `supabase/functions/products-list/index.ts`: read from `storefront_products` when its freshness stamp is recent, else `v_storefront_products`; raise `STALE_FALLBACK_MS`; reset the abort budget on retry.
- Cron job hitting `products-list` for the two default queries every few minutes to keep the edge cache warm.

## Verification

- Compare `storefront_products` row count and a sample of ids/prices/stock against `v_storefront_products` before switching reads.
- Time the default popular/featured queries against the snapshot (target well under 500ms cold).
- Live-check home, shop, a category with filters, deep pagination, and search; confirm no `products-list` errors in the logs afterwards.
