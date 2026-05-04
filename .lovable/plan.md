## Wire up WooCommerce staging credentials

### What I'll do once you approve

1. **Update `WOO_STORE_URL`** — open the secure secret form so you can paste the staging base URL (e.g. `https://staging.partyplanet.com`, no trailing slash, no `/wp-json`).

2. **Add two new secrets** via the same secure form:
   - `WOO_CONSUMER_KEY` — your `ck_...` value from WooCommerce → Settings → Advanced → REST API
   - `WOO_CONSUMER_SECRET` — your `cs_...` value
   
   These will be available to all edge functions as environment variables. They are never exposed to the browser.

3. **Patch the `woo-categories` edge function** to:
   - Detect non-JSON responses (HTML / login pages / maintenance walls) and return a clear error instead of a generic JSON parse crash.
   - Send a `User-Agent` header (some hosts block default fetch UAs).
   - Force-refresh the in-memory cache after the URL change so we don't serve the old failure.

4. **Redeploy** the function and **test** it directly with `curl_edge_functions` to confirm we get back real categories from your staging Woo install. I'll show you the response.

5. **Report back** with the live category list and any slugs that don't match your editorial catalog (`src/config/catalog.ts`) so we can reconcile names before building product/cart functions on top.

### What this does NOT do yet
- No product fetching, no cart, no checkout handoff — those are the next step once categories are confirmed working against staging.
- No webhooks.

### Technical notes
- Authenticated REST keys (`ck_`/`cs_`) aren't strictly required for the public Store API categories endpoint, but we'll need them imminently for products with full pricing, variations, and order creation, so we add them now in one pass.
- Secrets are stored at the project level; rotating them later is a one-click action.