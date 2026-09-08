# Make Woo (and Lightspeed) product changes reach the site fast

## What I found

I checked the live sync before writing this:

- Woo notifications (webhooks) ARE arriving and working — product and variation updates landed on the site in the last minute (e.g. products 39340-39343, 81601).
- 3,917 products were refreshed in the last hour, 6,346 in the last day, most recent 15 seconds ago. So the pipe is not dead.
- The problem is the **full catalog pass**: it is stuck at page 39 of 215 and the sync record shows `stall-recovery: reset after 132m without success`. Every time it stalls it resets to page 1, so it never finishes a complete comparison of all ~10,700 products.
- Consequence: anything Woo does not announce (edits that don't bump the modified date, category add/remove, bulk edits, imports from Lightspeed) can sit stale for hours or indefinitely, because only the "recently modified" catch-up and a partial category check are actually completing.
- Lightspeed is a separate hop: Lightspeed pushes to WooCommerce on its own schedule, and this site reads from WooCommerce. If Lightspeed→Woo is slow, nothing here can make it faster; we can only make Woo→site near-instant and show when data last synced.

## Plan

1. **Stop the full pass from stalling**
   - Make each full-cycle batch smaller and strictly time-boxed so a slow Woo page can't burn the whole run.
   - Track and skip repeatedly failing pages instead of letting one bad page reset the entire cycle.
   - Raise the stall-recovery behaviour: resume from where it stopped instead of restarting at page 1.

2. **Add a fast "changed anything" checker**
   - Every few minutes, compare a lightweight fingerprint (id, price, stock, status, categories, modified date) for a rolling slice of the catalog against Woo, and re-pull only the products that differ.
   - Full catalog covered on a predictable rotation (target: every product verified at least a few times a day) instead of depending on a cycle that never finishes.

3. **Make category and bulk edits propagate**
   - Extend the existing category reconcile to cover all categories per day rather than the subset it manages today.

4. **Confirm Woo is announcing everything**
   - Verify the Woo notification list covers product created/updated/deleted, variation created/updated/deleted, and category changes — add any missing ones so instant updates cover more cases.

5. **Visibility**
   - Add a small "last synced" and "pending catch-up" readout on the existing admin sync page, plus an alert when a full pass hasn't completed in 24 hours, so a stall is obvious instead of silent.

6. **Lightspeed**
   - Confirm how often Lightspeed pushes to WooCommerce. If it's on a slow timer, that delay is the real bottleneck for POS-driven changes and needs to be shortened on the Lightspeed side; I'll report the measured lag.

## Technical notes

- Files: `supabase/functions/woo-sync/index.ts` (batch deadlines, fingerprint pass, category reconcile scope), `supabase/functions/woo-sync-runner/index.ts` (stall handling, resume instead of reset, failed-page quarantine), `sync_state` table (new columns for cursor and quarantine list), `src/pages/admin/SyncStatus.tsx` (readout).
- Cron: keep the 15-minute runner; add a short-interval fingerprint job.
- No storefront caching changes needed — list responses cache for only 15s.
