## What's actually running

There's one nightly job: `woo-nightly-reconcile` at 3:15 AM, calling `woo-sync?kind=reconcile`. It's a full sweep that reconciles the local product cache against WooCommerce as a safety net in case a webhook was missed.

Everything else scheduled is either already inactive or short-interval queue workers (`process-woo-finalization` every 20s — this drives paid-order finalization, do NOT touch).

## Recommendation

Webhooks + on-demand refresh already cover normal product/order updates. The nightly reconcile only matters if a webhook silently fails. Two safe options:

- **Disable it entirely.** Zero credits from this job. Risk: if a webhook ever drops, a product could be stale until you manually refresh. You can always re-enable later.
- **Reduce to weekly** (Sunday 3:15 AM). ~1/7 the credits, keeps a safety net.

## Change

Run one SQL against `cron.job`:
- Disable: `UPDATE cron.job SET active = false WHERE jobname = 'woo-nightly-reconcile';`
- Or weekly: `SELECT cron.alter_job(47, schedule => '15 3 * * 0');`

No code or function changes. Nothing else touched.

Which do you want — disable, or weekly?