Auto-generate high-quality short + long product descriptions for the 8,342 published products with missing/thin copy, write them to the Lovable DB, and push both fields back to WooCommerce.

## How it works

1. **New edge function `generate-product-descriptions`** (admin-only). Two modes:
   - `POST /start` — kicks off a background job that selects products with `status='publish'` AND `length(trim(coalesce(short_description,'')))<40`, processes them in batches of 25 with concurrency 5, then exits. Uses `EdgeRuntime.waitUntil` so the HTTP response returns immediately.
   - `GET /status` — returns rows processed / failed / remaining (reads `sync_runs` for the active run).

2. **Generation prompt.** For each product we send name, primary category, category path, brand, theme/character/occasion/holiday, color/size/material/pack_count, balloon_type/inflation_type when present. Model: `google/gemini-3.1-flash-lite` (cheapest high-volume Gemini, plenty for product copy). Structured output via `Output.object` returning:
   - `short_description` — 1–2 sentence card blurb, 140–220 chars, no marketing fluff, no emojis.
   - `description` — HTML: one 2–3 sentence intro paragraph + a `<ul>` of 3–5 spec/feature bullets pulled from the attributes (size, pack count, material, occasion, etc.). 350–700 chars.

   Tone: clear, retail, benefit-led, never invents specs. If an attribute isn't on the product we don't mention it.

3. **Persist.** For each product:
   - `UPDATE products SET short_description=$1, full_payload = jsonb_set(full_payload, '{description}', $2::jsonb) WHERE id=$3` (storefront renders both immediately).
   - `PUT https://connector-gateway.lovable.dev/woocommerce/products/{woo_id}` with `{ short_description, description }` so the change lands in Woo too.
   - On Woo failure, still keep the DB write and log the error; the row is retried next run.

4. **Progress + safety.** Each run inserts a row into `sync_runs` (`kind='product-descriptions'`) with running counts. The function refuses to start a second run if one is already `running`. Throttles to ~6 req/s into Lovable AI and ~4 req/s into the Woo gateway to stay under rate limits; surfaces 402/429 errors back into `sync_runs.error` and stops cleanly so it can be resumed.

5. **Tiny admin trigger.** Add a "Generate product descriptions" panel to the existing admin sync page (or `/admin/data` if that's where sync controls live — confirmed during build). Shows count remaining, Start button, and live status polled every 5s. Restricted to users with the `admin` role via `has_role`.

## Cost & runtime
- ~8,342 calls × small prompt + small structured output. Gemini 3.1 Flash Lite is the cheapest option in the catalog. Expect roughly 30–60 min wall-clock with the concurrency above.
- Resumable: if the function dies, the next `/start` picks up the remaining empty rows automatically.

## Files
- `supabase/functions/generate-product-descriptions/index.ts` — new.
- `src/pages/admin/...` (existing sync admin page) — small "Product descriptions" card.
- No schema changes; uses existing `products.short_description`, `products.full_payload.description`, and `sync_runs` table.

## Verification
- Run on a 10-product dry-run subset first (function accepts `?limit=10`). Spot-check 5 products in the storefront and 5 in WooCommerce admin.
- Then run unlimited; watch `sync_runs` until done.
- After completion: `select count(*) from products where status='publish' and length(trim(coalesce(short_description,'')))<40` should be 0.