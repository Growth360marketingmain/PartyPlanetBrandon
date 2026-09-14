# Code health pass: products, listings and search

## What I found first

The site is in better shape than it feels. Right now there are **no type errors, no failing tests, no database warnings, and no live errors on the site**. So the "constant issues" aren't one broken thing — they're a handful of fragile spots that misbehave under real-world conditions (a slow moment on the backend, a deploy while someone is shopping, a long browsing session).

I verified each item below by reading the actual code, not by guessing.

## The real problems worth fixing

**1. A blank white page instead of an error message.** There is no safety net anywhere in the app. Pages like Shop, Product, Cart and Checkout load on demand, and when a shopper is mid-session during a deploy, that load can fail — the result is a blank white screen with no way to recover except knowing to refresh. This is the single most likely cause of "the site broke for me" reports.

*Fix:* add one safety net around the whole site that catches these failures, reloads once automatically for stale-page errors, and otherwise shows a friendly "Something went wrong — reload" panel.

**2. A category or search page can stay empty for the rest of the session.** The product data is remembered in the browser to keep things fast, but an empty or failed response gets remembered exactly like a good one, with no expiry. If the backend hiccups once, that page keeps showing "no products" even after the backend recovers, until a full refresh.

*Fix:* only remember genuinely successful responses, expire remembered data after about a minute, and never remember a failed one.

**3. Browser memory grows without limit on long sessions.** Every category, filter combination and search term a shopper types adds a permanent entry to the in-browser memory, never removed. On a phone during a long shopping session this shows up as sluggishness.

*Fix:* cap the number of remembered entries and drop the oldest ones.

**4. A failed request can be treated as success.** The product-loading code accepts a failed server response as valid data whenever the response body happens to contain an (empty) product list, so the real error never surfaces — it just looks like an empty shelf.

*Fix:* check the response status properly and surface real errors.

**5. Product pages aren't being cached at all.** The backend writes its remembered copy of a single product under one key but reads it back under a different one, so that cache never hits. Product pages do more work than they need to on every view.

*Fix:* use one consistent key.

**6. "Next page" can lead to an empty page.** On filtered category pages the item count is an estimate, so pagination occasionally offers a next page that has nothing on it.

*Fix:* tighten the page-count calculation so it never advertises a page beyond the real results.

**7. Backend memory has the same no-limit issue as the browser.** The product service remembers every unique filter/search/page combination from every shopper with no cap — the code's own comments name this as the cause of past timeouts and 503 errors.

*Fix:* cap it with simple eviction.

**8. Shop page category labels can go stale mid-session.** The navigation bar refreshes its categories live; the Shop page uses a second, separate source that never refreshes after loading. After a category edit these two can disagree for the rest of the session.

*Fix:* have the Shop page refresh on the same live signal the navigation uses.

**9. Hard-to-diagnose failures.** When product loading does fail, the error is trimmed down to a generic message with nothing to trace it back to in the logs, which is part of why these issues have been slow to pin down.

*Fix:* attach a short request ID to failures and log it, so any future report can be traced in seconds.

## What I checked and am deliberately not changing

- **The product page's two data sources are correct as-is.** It reads from the fast database copy and only falls back to live WooCommerce when a product isn't synced yet. That's intentional and I'm leaving it alone.
- **Search permissions are fine.** The ranked search runs with the right privileges and already falls back to simple name/item-number matching if it fails.
- **The repeating browser console warning comes from a third-party library**, not from your code. Harmless; no shopper impact.
- **Desktop and mobile styling, layout, copy and pricing logic are untouched.** This pass is stability only — nothing visible changes except better behaviour when something goes wrong.

## Technical detail

- New `src/components/ErrorBoundary.tsx` (class component with `componentDidCatch`), wrapping `<Routes>` in `src/App.tsx`; detects `ChunkLoadError` / "dynamically imported module" and performs a single guarded `location.reload()`, otherwise renders a reload panel.
- `src/lib/woo/useDbProducts.ts`: add TTL + insertion-order eviction (cap ~200) to `productListCache` / `productDetailCache`; cache only when `res.ok`; stop accepting non-2xx responses that contain a `products` array; propagate real error strings.
- `supabase/functions/products-list/index.ts`: collapse `cacheKey`/`cacheKey2` to a single superset key (fixes the never-hit slug cache); cap `CACHE` / `HEAD_COUNT_CACHE` at ~500 entries with eviction; clamp `total_pages` so it can't exceed the real result set on estimated counts; add a short request ID to error payloads and log lines.
- `src/lib/woo/useWooCategories.ts`: subscribe to the existing `storefront:invalidate` window event so `useHydratedCatalog` refetches like `useLiveWooCategories` does.

## Verification

- `tsgo` typecheck and the vitest suite must stay green.
- Redeploy `products-list`, then live-test: broad search (`balloons`) page 1 and a deep page, a filtered category with paging to the last page, a product page, and a category with genuinely zero results.
- Playwright pass over home, shop, a product page, cart and checkout at 390px and 1280px to confirm nothing visual regressed.
- Force a chunk-load failure to confirm the safety net recovers instead of white-screening.
