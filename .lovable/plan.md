## Goal

Make the Lightspeed → WooCommerce → Lovable (Supabase) pipeline reliable so product edits, stock changes, categories, and orders update in real time — matching what Lightspeed pushes into `backendpartyplanetbrandon.com`.

## What I found during exploration

- Data still moves in one direction: `products` table has 9,323 rows, most-recent `date_modified = 2026-07-07 01:33 UTC`, so the resync path is working.
- The `woo-webhook` function has been silently failing since **2026-07-06 21:22 UTC**. Every attempt lands in `sync_runs` as `status='error'` with `Unexpected token '<', "<!doctype "...` — the WooCommerce REST call through the connector gateway is returning an HTML page (challenge / login / permalink issue) instead of JSON.
- No `woo-webhook` invocations at all in the last 2 hours, meaning either WooCommerce stopped delivering webhooks, or the signature is failing before we log a run (currently we only insert a `sync_runs` row after signature verification passes).
- Order webhooks currently write to `orders` from the webhook payload only. If the payload is missing (or arrives before Woo commits), we never re-fetch, so order status can lag.
- Stock/quantity for variable products is derived only inside `mapProduct`, so if variation webhooks fire without parent refetch, the parent row's `stock_quantity` can go stale.
- `woo-sync` full sync still works but there's no scheduled cadence, so if webhooks silently fail we drift until someone runs it manually.

## What I will change

### 1. Fix the webhook JSON-vs-HTML failures
- Confirm the WooCommerce store URL configured on the connector is the canonical HTTPS domain with pretty permalinks (`/wp-json/wc/v3/...`). If the gateway is hitting an HTML challenge page, surface it clearly.
- In `woo-webhook` swap the last direct `res.json()` / `JSON.parse` paths for `wooJson()` from `_shared/woo.ts` so every failure records `status`, `content-type`, and a body preview in `sync_runs.error_message` (the current message is useless).
- Insert the `sync_runs` row **before** signature verification with `status='invalid_signature'` on failure, so we can see delivery attempts even when the shared secret drifts.

### 2. Harden the webhook handler
- Always re-fetch the canonical Woo resource on `product.*` / `product_variation.*` / `order.*` events instead of trusting the webhook body (Woo often sends partial payloads).
- On `product_variation.*` refetch parent + all sibling variations and recompute derived stock/price on the parent row.
- On `order.*` refetch `/orders/{id}` so `date_paid`, `transaction_id`, tracking meta, and line items are authoritative.
- Move `recompute_category_counts` into `EdgeRuntime.waitUntil` in every branch so we never risk a 502.

### 3. Add a self-healing safety net
- Add a scheduled `woo-sync-runner` invocation (Supabase cron, every 15 min) that pulls anything modified in Woo since `sync_state.last_full_sync_at` and upserts it. This catches missed webhooks automatically.
- Extend `sync_state` with `last_webhook_at`; the admin Sync Status page shows a warning when it's older than 30 min.

### 4. Real-time propagation to the storefront
- `useLiveStock` / `useRealtimeStorefront` already subscribe to `products` changes — confirm they cover `stock_quantity`, `price`, `sale_price`, `stock_status` and are wired on PDP, cart, and category grids.
- Add the same realtime subscription to `orders` on the order-confirmation and admin order pages.

### 5. Admin visibility
- On `/admin/sync-status`: show last webhook time per topic, last full sync, error counts, and a "Test webhook" button that hits `/functions/v1/woo-webhook` with a signed payload.
- On `/admin/woo-setup`: verify the webhook secret, delivery URL, permalink structure, and Woo REST reachability with a single "Run diagnostics" click.

## Deliverable

```text
Lightspeed ──► WooCommerce ──► Lovable Cloud (Supabase)
                    │              │
                    │  webhooks   ─┼─► woo-webhook (JSON-safe, always re-fetch, always logged)
                    │              │
                    │  cron 15m   ─┼─► woo-sync-runner (safety net)
                    │              │
                    └────────────► /admin/sync-status (live health)
```

After the change: every Lightspeed edit lands in Woo, fires a webhook, is re-fetched by `woo-webhook`, upserted into `products` / `product_variations` / `orders`, and the storefront updates within ~1s via Supabase Realtime.

## Confirm before I build

- OK for me to add a Supabase cron job that runs `woo-sync-runner` every 15 minutes?
- OK to insert a `sync_runs` row on invalid-signature attempts (adds rows for probes and bad-secret deliveries but makes debugging much easier)?
