# Fix products-list timeouts (57014) on shop/category pages

## Confirmed problem
`supabase/functions/products-list/index.ts` runs many sequential queries per request against `products`, `woo_categories`, `product_category_assignments`, `virtual_product_groups`, with a very wide `SELECT_FIELDS` list. Under load Postgres cancels statements (57014), surfacing as 504/502. The per-instance in-memory cache doesn't help cold requests.

## Plan

### 1. Add database indexes (migration)
Add indexes covering the hot listing filters. All plain `CREATE INDEX IF NOT EXISTS` so the migration is idempotent:
- `products (slug)` — single-product lookup
- `products (status, catalog_visibility, stock_status)` — always-on filter
- GIN on `products (category_slugs)` — array containment
- GIN on `products (category_ids)` — array containment
- `products (clean_primary_category)` — department filter
- `products (clean_subcategory)` — sub-department filter
- `product_category_assignments (category_id, approved)` — cross-category joins
- `product_category_assignments (woo_product_id)` — reverse lookups

### 2. Shrink `SELECT_FIELDS`
Drop columns not used by the storefront grid (e.g. `regular_price`, `sale_price`, `manage_stock`, `backorders`, `color_exact`, `variation_sizes`, `category_paths`, several `clean_*` fields only used on PDP). Keep only what `ProductCard` renders. Estimated ~40% payload reduction.

### 3. Parallelize independent lookups
Where the handler currently `await`s sequentially (virtual groups, overrides, descendants, cross-category assigns), batch with `Promise.all`. Do not change response shape.

### 4. Enforce keyset/limit safety
Cap `per_page` server-side (e.g. max 60), reject unbounded queries early.

### 5. Verify
- Deploy migration + edge function.
- Hit `/functions/v1/products-list?category=balloons` cold, check `supabase--edge_function_logs` for 57014 and p95 latency.
- Run `EXPLAIN (ANALYZE, BUFFERS)` on the main listing query via `supabase--read_query` to confirm the new indexes are used.

## Out of scope
- Materialized views / pre-aggregated listing tables (larger change; revisit if indexes + trimming don't close the gap).
- Moving the cache to Redis/edge KV.

Approve to proceed.
