Fix top-level shop hub pages (e.g. `/shop/costumes`, `/shop/seasonal`, `/shop/birthdays`) so they show only products in that hub instead of every product in the store.

## Root cause
`src/pages/Shop.tsx` only filters single-segment paths when the slug is a key in the static `EDITORIAL_TO_WOO` map. Live Woo hub slugs from the database (`seasonal`, `birthdays`, `shop-by-color`, etc.) don't match the editorial keys (`seasonal-holiday`, `birthday`), so the page falls through with no category filter and renders the unfiltered global catalog.

## Fix
In `src/pages/Shop.tsx`, when `activePath.length === 1` and the slug isn't `sale` and isn't an editorial key, treat it as a real Woo category leaf and query with `category: topSlug, includeChildren: true`. This uses the live `woo_categories` tree so every descendant product rolls up under the hub.

Behavior after:
- `/shop/costumes` → all costumes + every costume subcategory
- `/shop/seasonal` → all seasonal/holiday products
- `/shop/birthdays`, `/shop/shop-by-color`, etc. → scoped to that hub
- `/shop/balloons`, `/shop/party-supplies`, `/shop/themes-occasions` (already editorial-mapped) keep working
- `/shop/<hub>/<sub>` deep links unchanged
- `/shop/sale` unchanged
- `/shop` (root, all products) unchanged

## Verification
Use Playwright to load `/shop/costumes`, `/shop/seasonal`, `/shop/birthdays` and confirm the product count in the header matches the hub (not the global total), and that clicking each top-level nav item from the dropdown lands on a scoped grid.