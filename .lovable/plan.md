## Goal
Reduce the four non-build-mode credit buckets you flagged. Here's what's realistic for each.

## 1. Cloud compute XL — 369 credits (biggest win)
You already resized to **Mini**, but billing still shows XL usage. That means the resize either didn't stick or is queued behind a support action.

- Re-check current instance size via `db_health` / `project_info`.
- If it still reports XL, trigger another resize down to **Micro or Small** (whichever is the smallest your traffic supports) and confirm the new size is live.
- If it reports Mini/Small already but billing still shows XL, this is a billing-side issue only Lovable support can fix — I'll draft a short support message for you to send.

Expected savings: up to ~300+ credits/mo once actually on Small/Mini.

## 2. Cloud realtime — 205 credits
Realtime is billed per subscription-minute. Current usage:
- `useLiveStock` on every PDP (public)
- `useRealtimeStorefront` on `/admin/*` only (already gated)
- `delivery_bookings` was just removed from the publication (security fix)

Reductions:
- Replace `useLiveStock` on public PDPs with an **on-focus refetch** (revalidate stock when tab regains focus or user clicks Add-to-Cart) instead of an always-on subscription. Admins keep realtime.
- Audit any remaining `supabase.channel(...)` calls and confirm they unmount cleanly.

Expected savings: ~150–180 credits/mo.

## 3. Project Monitoring — 66 credits
This is the background health/parity/sync monitoring. Options:
- Lower parity-check cron further (currently every 6h → move to **daily** or **on-demand only**).
- Disable any remaining scheduled health pings that duplicate what webhooks already tell us.

Expected savings: ~40–50 credits/mo. Trade-off: slower to notice drift between Woo and the DB — webhooks still cover the normal path.

## 4. Cloud egress — 50 credits
Egress is bytes leaving the DB/functions. Main drivers:
- `products-list` response size
- Image proxying (if any) through functions

Reductions:
- Trim `products-list` payload further (drop unused fields, cap description length for list views, keep full detail only on PDP fetch).
- Confirm product images are served directly from the CDN, not proxied through an edge function.

Expected savings: ~15–25 credits/mo. Small bucket, low priority vs. #1 and #2.

## Suggested order
1. Fix compute sizing (biggest lever, may need support).
2. Swap `useLiveStock` subscription for on-focus refetch.
3. Reduce monitoring cron cadence.
4. Trim `products-list` payload.

## Questions before I build
- **Compute:** OK to try resizing to **Small** (or Micro) automatically? If it's already there, do you want me to draft the support message?
- **Realtime stock on PDPs:** OK to drop the live subscription and refresh stock on tab focus + Add-to-Cart click instead? (Stock will be accurate at purchase, just not tick down in real time while you stare at the page.)
- **Monitoring:** move parity check to **daily** or **off (on-demand only)**?
- **Egress:** OK to trim list responses (shorter descriptions, fewer fields) as long as PDPs stay full?
