Based on the current code:

1. **WooCommerce webhook path** — `supabase/functions/woo-webhook/index.ts` listens for `product_category.*` events (created/updated/deleted). When Woo fires one, the function re-fetches the full category list from WooCommerce and upserts it into `public.woo_categories`. The storefront (`useLiveWooCategories`) reads that table live, so a new category would show up as soon as the webhook is processed.

2. **Scheduled sync path** — `supabase/functions/woo-sync-runner/index.ts` starts every sync cycle with `kind=categories`, which also refreshes `woo_categories`. If a `pg_cron` job is calling `woo-sync-runner` on a schedule, new categories will appear on that schedule even without a category webhook.

3. **Manual path** — Admins can also hit `/admin/sync` or call `woo-sync?kind=categories` directly to force a refresh.

So the answer is **yes, but only if one of those triggers is configured**. If the WooCommerce webhook for category events is not enabled (or its delivery URL/secret is wrong), or if the cron job is not scheduled, a new category will not appear until the next manual or scheduled sync.

No plan is needed unless you want me to verify the webhook/cron configuration or add an automatic fallback.