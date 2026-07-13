## Goal

Trigger the existing `woo-sync` edge function in `kind=reconcile` mode right now so the local product mirror is refreshed against WooCommerce, instead of waiting for the 03:15 UTC nightly job.

## What this does

- Fetches the full live product ID list from WooCommerce.
- Upserts current product data (price, stock, images, categories) for anything Woo returns.
- Calls `prune_orphan_products` to delete local rows whose Woo IDs no longer exist upstream (with the built-in safety abort if Woo returns fewer than 100 IDs).
- Runs `recompute_category_counts` so menu dropdowns and shop-page counts stay aligned.

Nothing is written back to WooCommerce — Woo remains the sole writer. No products are removed from Woo.

## Steps

1. Invoke `woo-sync` with `{ kind: "reconcile" }` from the sandbox using the project's service credentials.
2. Read the response (products upserted, orphans pruned, elapsed time) and surface it.
3. Query `woo_categories` to confirm menu counts refreshed and compare a couple of top-level categories against the shop-side count query to verify parity.
4. Report: number of rows upserted, number pruned (expected to be ~0 since we just ran it), and confirmed menu-vs-shop count parity.

## Rollback

None needed — reconcile is idempotent and read-only against Woo. If the safety guard trips (Woo returned <100 IDs), no deletes happen and the function returns an error we surface instead.
