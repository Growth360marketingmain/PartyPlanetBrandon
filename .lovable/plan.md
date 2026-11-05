# Fix the 5 findings from the site audit

## 1. Shop page showing "0 products"
Right now the shop shows "No products match your filters" whenever it has no products in hand. That includes a failed or slow load and the moment before loading starts, so crawlers and slow visitors can see an empty catalog.
- Only show "No products match" after a load finishes successfully and returns nothing.
- If loading fails: keep the loading placeholders, retry automatically once, then show "We couldn't load products — Try again" instead of "0 products".
- Hide the "0 products" count until the first load is done.
- Check `/shop` and a few categories with a slow connection and with a failed load.

## 2. Homepage and shop are invisible to search engines without JavaScript
- Add a static `<noscript>` and pre-rendered fallback block in the page: store name, address, phone, the main categories with links (Balloons, Bouquets, Costumes, Party Supplies, Christmas), and how to get items (ship / deliver / pickup).
- Add a static list of category links to the sitemap so crawlers find collections without running scripts.
- Limit: fully server-rendered product pages would need the TanStack Start upgrade ([what the upgrade gives you](https://lovable.dev/blog/building-apps-using-tanstack-start)). This plan does not include it.

## 3. Halloween title still on the homepage in November
- Make the built-in page title and description evergreen: "Party Supplies, Balloons & Costumes | Party Planet Brandon, FL", with nationwide shipping mentioned.
- Seasonal titles (Halloween and Christmas) are applied only while that season is running, and the share-preview text matches the evergreen version.

## 4. National shoppers can't tell what ships
- Add a slim "How to get it" strip on the homepage and shop with three clear options: **Ship to Me** (nationwide, most party supplies and costumes), **Local Delivery** (bouquets, within 75 driving miles of Brandon), **Store Pickup** (939 Oakfield Dr, Brandon).
- On product cards and product pages, show a small badge for the options that item allows ("Ships nationwide" / "Pickup & delivery only"). It uses the existing balloon and bouquet rules, so nothing about what can be bought changes.

## 5. Internal names like "#17 Bouquet C"
- Show a descriptive customer name on the storefront, built from the bouquet's contents and style (for example "Classic Latex & Foil Bouquet – Style C"). Keep "#17" visible as the item code.
- Use the new name in page titles, search results and Google/Meta feeds. Product IDs, prices and cart rules stay the same.
- Question for you: should I write these names automatically, or will you rename them in Lightspeed/Woo? Automatic names show on the website only.

## Technical details
- Shop.tsx: add `loaded` and `error` state from the products fetch. EmptyState renders only when `loaded && !error && products.length === 0`. Add an error state with a retry button.
- index.html: evergreen `<title>`, description, og and twitter tags, plus `<noscript>` content inside `<body>`. Seasonal titles are set through the existing per-page title logic and gated by the season hooks.
- New `FulfillmentStrip` component and a `fulfillmentBadges(product)` helper that reuses the current latex, mylar and bouquet rule helpers.
- New `displayName(product)` helper in `src/lib/seo/`, used by product cards, the product page, product schema data, google-merchant-feed and meta-catalog-sync. Bouquet names are mapped from the bouquet rules list.
