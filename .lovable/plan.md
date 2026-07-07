## Problem

Every WooCommerce webhook that reaches `supabase/functions/woo-webhook` is failing with:

```
Unexpected token '<', "<!doctype "... is not valid JSON
```

Confirmed via `sync_runs`: the last ~10 runs are all `kind=webhook`, `status=error`, same message. So Woo *is* posting to us — but the follow-up REST call the function makes back to your WordPress site is returning **HTML** instead of JSON, so nothing gets written to `products` / `product_variations`. That's why nothing on the storefront is updating.

The webhook re-fetches full product data via:

```
GET {WOO_STORE_URL}/wp-json/wc/v3/products/{id}
   Authorization: Basic base64(WOO_CONSUMER_KEY:WOO_CONSUMER_SECRET)
```

Common reasons that endpoint returns HTML:
1. `WOO_STORE_URL` points at the storefront (`partyplanetbrandon.com`) instead of the WP backend (`backend.partyplanetbrandon.com`) — `/wp-json` then hits Lovable and returns the SPA HTML shell.
2. WordPress permalinks are "Plain" (Woo REST needs pretty permalinks).
3. A WAF / security plugin / Cloudflare rule blocks server-to-server calls and serves a challenge page.
4. Consumer key auth fails and the site redirects to a login page.

Meanwhile, other edge functions (`_shared/woo.ts`) already talk to Woo through the working Lovable connector gateway (`WOOCOMMERCE_API_KEY` → `connector-gateway.lovable.dev/woocommerce`). The webhook is the only place still doing raw fetches with the consumer key.

## Plan

### Step 1 — Diagnose what WordPress is actually returning
Add a tiny diagnostic edge function `woo-diag` that:
- Calls `${WOO_STORE_URL}/wp-json/wc/v3/products?per_page=1` with the consumer-key Basic auth.
- Also calls the connector gateway (`/products?per_page=1`) as a control.
- Returns `{ status, content-type, first 400 chars of body }` for both.

Hit it once with `supabase--curl_edge_functions`, confirm the exact failure (wrong host / HTML 404 / WAF challenge / auth redirect), and tell the user what to fix on the WP side if needed (e.g. update `WOO_STORE_URL`, switch permalinks off "Plain", whitelist the edge function IP).

### Step 2 — Migrate `woo-webhook` off direct WP fetches, onto the connector gateway
Refactor `supabase/functions/woo-webhook/index.ts` so every outbound Woo call goes through `_shared/woo.ts` (`wooFetch` / `wooJson`) instead of `${WOO_STORE_URL}/wp-json/...` with Basic auth:

- Replace the product re-fetch (`/wp-json/wc/v3/products/{id}`) with `wooJson(\`/products/${id}\`)`.
- Replace `fetchVariations` with `wooJson(\`/products/${id}/variations?per_page=100&page=${n}\`)`.
- Replace the categories refresh (`/wp-json/wc/v3/products/categories`) with `wooJson('/products/categories?per_page=100')`.
- Drop the local `authHeader()` / `getStoreOrigin()` / `WOO_STORE_URL` dependencies for these calls.
- Keep signature verification, `sync_runs` bookkeeping, `mapProduct`, and the order/variation branches unchanged.
- Wrap each upstream call so a non-JSON body from the gateway logs status + first 300 chars and records a clear `sync_runs.error_message` instead of the current cryptic `Unexpected token '<'`.

This matches every other working Woo integration in the codebase and removes the class of failure entirely (wrong `WOO_STORE_URL`, WAF, permalinks, key-in-URL redirects) because the gateway is the only path we depend on.

### Step 3 — Verify
- Redeploy `woo-webhook` (automatic).
- Trigger a product update in WooCommerce (or run `woo-resync-product` on one SKU) and confirm:
  - New row appears in `sync_runs` with `status=success`.
  - `products.date_modified` for that SKU updates.
  - PDP / shop reflects the change.
- If Step 1 also showed `WOO_STORE_URL` was wrong, update that secret so any remaining direct-fetch fallbacks (e.g. `product-variations`) also start working.

## Out of scope
- Lightspeed → Woo direction. Your setup is Lightspeed → Woo → Lovable; Lightspeed writes to Woo through its own integration and is not touched here. If products still aren't reaching Woo after this fix, the next step is to verify inside WooCommerce admin that Lightspeed is actually pushing product changes — that's a Lightspeed/Woo config check, not a Lovable code change.
