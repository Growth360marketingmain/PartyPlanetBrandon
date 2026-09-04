# Write real product descriptions for the whole catalog

Right now 10,688 of your 10,800 live products have no description at all — the product pages show nothing but a title, price and photo. That's the single biggest thing holding back your product rankings on Google.

The fix: automatically write a detailed, SEO-focused description for every product, store it on the website (WooCommerce stays untouched), and publish it as soon as it's written. Best sellers and in-stock items go first.

## What each description will include

Written from what we already know about each product — its name, category, size, colour, theme, character/licence, pack count, material, balloon type and price — so nothing is invented:

- A 2–3 sentence opening that reads naturally and uses the terms people search for ("Doc McStuffins tutu costume for toddlers", "18-inch mylar birthday balloon")
- A short "What you get" list — size, pack count, material, colour, finish
- A "Perfect for" line tying it to the occasion, theme or party type
- A local line for Brandon/Tampa pickup and shipping, matching your existing balloon rules (bags only, inflation pickup-only, final sale where it applies)
- A one-line search summary used for the Google snippet on that product's page

Tone matches the rest of the site: friendly, plain, no fluff or invented claims (no fake reviews, materials, safety claims, or measurements we don't have).

## Order of work

1. Best sellers and in-stock products first
2. Everything else in the catalogue after that
3. New products get a description automatically the first time they sync in from your store

Descriptions publish as they're written, so pages start improving within the first run rather than at the end.

## What you'll see

- Every product page gets a full, readable description section instead of an empty one
- Google's listing for each product shows the real description instead of a generic line
- An admin page showing progress (how many done, how many left, and a way to re-write any single product you don't like)

## Technical notes

- New columns on `products`: `ai_description` (HTML), `ai_meta_description`, `ai_description_generated_at`, `ai_description_version`. Woo fields are never overwritten; `useDbProducts.ts` prefers the real Woo description when one exists and falls back to `ai_description`.
- New `product_description_jobs` queue table (product id, status, attempts, error, unique on product) plus a `job_state` lease row for single-flight locking.
- New edge function `generate-product-descriptions`: bounded batch per run (~25 products), lease-based single-flight lock, per-item idempotent status marking, backoff on 429/5xx, hard pause on 402/403 with a paused-state guard at entry. Model: `google/gemini-3.1-flash-lite` via Lovable AI (cheap, high volume), structured JSON output for description + meta description.
- pg_cron schedule every few minutes while the backlog drains; queue ordered by `best_seller`, `total_sales`, `stock_status`, then oldest.
- `woo-sync` enqueues newly added or renamed products.
- `Product.tsx` renders `ai_description` through the existing `RichDescription` component and feeds `ai_meta_description` into the `SEO` component and Product JSON-LD.
- Admin view at `/admin/descriptions` (admin role only) with counts, failures and a per-product regenerate action.

## Cost and timing

Roughly 10,700 AI calls on a low-cost model, drained in batches over a few days of background runs. Nothing runs on page views; the job stops itself if AI credits run out and tells you.
