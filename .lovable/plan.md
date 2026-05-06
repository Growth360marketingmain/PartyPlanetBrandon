## Goal

Confirm the current build matches the recommended Woo + Supabase + Lovable architecture, prove the live sync path works end-to-end, and give you a single page to monitor it going forward.

## What we'll do

### 1. Architecture audit (no code changes, written report)

Compare current code against the recommended stack and produce a short pass/fail list covering:

- Frontend reads from Supabase cache (not live Woo) — check `useDbProducts`, `products-list` edge function.
- Woo secrets only used server-side — confirm `WOO_CONSUMER_KEY/SECRET` are never imported in `src/`.
- Two-API split: REST for sync, Store API for cart/checkout — confirm checkout uses `buildWooCheckoutUrl` redirect (Option A) and not custom Store API calls.
- Webhook receiver exists and verifies signature — `woo-webhook/index.ts`.
- Variations synced to `product_variations` table — verified.
- Nightly reconciliation job — check if `pg_cron` is scheduled; if not, flag as gap.
- Stock validation on Add to Cart — confirm `maxStock` clamp in `cart-store`.

Deliverable: a checklist in chat with ✅ / ⚠️ / ❌ per item.

### 2. End-to-end smoke test (live, automated)

Pick one real Woo product from staging via SQL, then:

1. Hit `products-list` edge function for its category → confirm it appears.
2. Hit `product-variations` for the parent → confirm sizes/SKUs/stock match the DB row.
3. Open the PDP URL in the preview browser, screenshot it, confirm price/stock/variation selector render.
4. Build a `buildWooCheckoutUrl` for that product and confirm the URL has correct `add-to-cart`, `variation_id`, `quantity` params (do not actually place an order).
5. Verify cart store rejects qty > stock.

Deliverable: pass/fail per step with screenshots and the URLs we tested.

### 3. Sync health verification

- Query `sync_runs` for the last 20 runs → show success rate, last webhook timestamp, last full-sync timestamp.
- Query `products` for rows where `date_modified` (Woo) is newer than `updated_at` (Supabase) by > 1 hour → these are stale rows that webhooks missed.
- Count products by `stock_status` and compare to a fresh `wc/v3/products` count for a sample of 20 IDs to detect drift.
- Check if a nightly reconciliation cron exists; if not, recommend adding one (separate follow-up task).

Deliverable: numbers in chat, plus a list of any stale product IDs found.

### 4. Build `/admin/debug` health dashboard

A single protected page (admin role only) showing live counts and recent activity:

```text
┌─────────────────────────────────────────┐
│ Sync Health                             │
├─────────────────────────────────────────┤
│ Products in cache: 1,279                │
│ Variations: 4,231                       │
│ Categories: 87                          │
│ Last full sync: 3h ago ✅                │
│ Last webhook: 12m ago ✅                 │
│ Stale products (>1h drift): 0 ✅         │
├─────────────────────────────────────────┤
│ Recent sync_runs (last 10)              │
│  • webhook  success  234ms  2m ago      │
│  • webhook  success  198ms  12m ago     │
│  • full     success  41s    3h ago      │
│  • webhook  error    timeout 5h ago ❌  │
├─────────────────────────────────────────┤
│ Last 5 webhook errors                   │
│  • product 12345 — fetch timeout        │
└─────────────────────────────────────────┘
```

Reuses existing `sync_runs`, `products`, `product_variations`, `woo_categories` tables. No new tables. RLS already restricts `sync_runs` to admins.

Adds a "Trigger full sync now" button that calls the existing `woo-sync` function, and a "Resync this product" input (woo_id → calls `woo-resync-product`).

Lives at `src/pages/admin/Debug.tsx` (file already exists — we'll flesh it out).

### Out of scope this pass

- Nightly cron job (separate small task once we confirm it's missing).
- Building Option B headless checkout.
- Touching the existing Bouquet/preview work.

## Verification you'll run yourself after

1. Open `/admin/debug` → all green.
2. Edit a product price in Lightspeed → push to Woo → wait ~30s → refresh dashboard → "Last webhook" should be seconds-old, and PDP shows new price.
3. Open any PDP, try to add qty 999 → should clamp to stock.
