# Stop wasting credits on Woo polling

## What's currently burning credits

Every one of these hits WooCommerce and/or an edge function on a timer, whether or not anything changed:

**Server-side cron jobs (biggest cost)**
- `woo-sync-runner-15m` — every 15 min, pulls modified products from Woo
- `woo-sync-runner-fallback` — every 15 min, same thing (redundant safety net)
- `parity-check-hourly` — every hour, compares DB vs Woo counts
- `woo-nightly-reconcile` — 3:15am daily, full reconcile
- `process-woo-finalization` — every 20s, drains local order queue (not a Woo poll — keep)

**Browser polls (fires for every visitor, every tab)**
- `useDbProducts.ts` — `setInterval(bump, 30_000)` re-queries product list every 30s
- `useProductVariations.ts` — `setInterval(refresh, 30_000)` re-queries variations every 30s per PDP

The `woo-webhook` edge function already exists and is wired up to receive Woo product/order events, so the constant polling is redundant.

## Plan

1. **Disable the redundant Woo polling crons** — turn off jobs `7` (woo-sync-runner-15m) and `54` (woo-sync-runner-fallback) and `49` (parity-check-hourly). Keep `47` (nightly reconcile at 3:15am) as a once-a-day safety net in case a webhook is missed. Keep `66`/`68` (order-finalization queue drain) — that's local queue processing, not a Woo poll.
2. **Remove the 30-second browser polls** in `src/lib/woo/useDbProducts.ts` and `src/lib/woo/useProductVariations.ts`. Data still refreshes via:
   - the existing `storefront:invalidate` window event (fired by realtime + webhook),
   - the Supabase realtime subscription in `StorefrontRealtime`,
   - a one-time fetch when the component mounts or the tab regains focus.
3. **Add a visibility/focus refetch** so returning to a tab pulls fresh data once, instead of every 30s while idle. Cheap and covers the "user left tab open for an hour" case.
4. **Verify webhook coverage** by listing registered Woo webhooks via `woo-webhooks-manage` and confirming `product.created/updated/deleted` and `order.created/updated` are all active on the live store. If any are missing, re-register them so the site truly updates from Woo push events.

## Result

- No more 15-min or hourly Woo pulls.
- No more per-visitor 30-second background queries.
- Product/order changes still appear in near real time via the Woo → `woo-webhook` → DB → realtime → UI path.
- One nightly reconcile remains as a belt-and-suspenders sweep for anything a webhook may have dropped.

## Technical details

- Cron changes will be a migration using `cron.alter_job(job_id, active := false)` for jobs 7, 49, 54.
- Client hooks: delete the `setInterval` + `clearInterval` blocks; add `visibilitychange`/`focus` listener that calls the existing `bump`/`refresh` function once when the tab becomes visible again (debounced to at most once per 60s).
- No changes to `woo-webhook`, order processing, checkout, or Stripe flows.
