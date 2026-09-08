# Get more visitors, keep them browsing longer

## What the numbers actually show

Two things I confirmed before writing this:

- **Google Search Console (Aug 9 – Sep 5): 1,192 clicks, 28,717 impressions, average position 9.2.** Of those clicks, **1,126 went to the homepage**. The shop page got 4 clicks from 297 impressions; product pages get impressions but almost no clicks. So Google already shows the store to people — they mostly aren't clicking anything except the homepage, and once they land they view about 1 page and leave.
- **Almost all queries bringing people in are brand or "near me" terms** ("party planet", "party city near me", "party store near me", "costume store near me"). Nothing product- or occasion-specific is ranking yet.
- Site traffic stats are heavily inflated by overseas bot hits, so the 98% bounce figure isn't a real measurement. We'll judge progress by Search Console clicks and by how many people move past the first page.

The opportunity is clear: turn the homepage's traffic into browsing, and give Google real pages for the searches that convert (occasions, balloons, costumes, local terms).

## Part 1 — Keep people moving past the first page

1. **Recently viewed + "keep shopping" row** on the homepage, product pages and cart, so a returning visitor lands back where they were.
2. **Save for later / favorites** — a heart on every product card and product page, saved to their account or their browser, with a small saved-items page. Gives people a reason to come back.
3. **Stronger "complete the party" suggestions** on product pages: bundle the balloons, weights, bags, tableware and candles that go with the item, with an add-all button. Today only inflation accessories and similar products show.
4. **Trust block on every product page**: pickup-today availability, store hours and address, real Google review snippets, return/final-sale clarity, and delivery/shipping estimate — all above the fold on mobile.
5. **Faster path to checkout**: add-to-cart from the grid for simple products, a slide-out cart with an obvious checkout button, and a sticky add-to-cart bar on mobile product pages.
6. **Better empty and dead ends**: search with no results, out-of-stock products and 404s all get "shop these instead" rows rather than a stop sign.
7. **Homepage re-order for shoppers**: occasion tiles (Halloween, birthdays, baby shower, graduation), best sellers, and a clear "Order balloons for pickup" path near the top, since the homepage is where nearly everyone lands.

## Part 2 — Bring in more visitors from Google (organic only)

1. **Occasion and local landing pages** — real pages with real products, prices, pickup info and photos, targeting searches I verified have local demand: party store Brandon FL (90/mo), balloon arch Tampa (70/mo), balloon delivery Tampa (50/mo), Halloween costumes Tampa (50/mo), plus balloon bouquets Tampa and party supplies Brandon FL. Three balloon pages already exist; these extend the set and get linked from the header, footer and homepage.
2. **Make category pages rankable** — right now they're nearly invisible in Google. Each main category gets a real intro paragraph, an FAQ block, structured data, and links to related categories and guides.
3. **Product page fixes at scale** — unique titles and descriptions, product schema with price/stock/pickup, image alt text, and breadcrumb links so individual products can pick up long-tail searches (the Stranger Things costume page already gets 216 impressions with 3 clicks — that's a title/description problem, not a ranking problem).
4. **A small guides hub** (`/guides`) with 6–8 genuinely useful posts: how many balloons for an arch, helium balloon float times, costume sizing, kids' birthday checklist, gender reveal ideas, Halloween decorating. Each links to the products it mentions. One guide exists today; this builds the hub around it.
5. **Local business essentials** — confirm the store's name, address, hours and services are consistent everywhere on the site and match your Google Business Profile, add a location page with map/directions/parking, and add review and FAQ structured data so listings look richer in results.
6. **Sitemap and internal linking pass** so all the new pages get crawled and pass value to categories and products.

## Part 3 — Email and social (free channels)

1. **Turn the welcome offer on** as planned and add a lighter "get party ideas + deals" signup in the footer and on guide pages.
2. **Back-in-stock and price-drop email requests** on out-of-stock products.
3. **Instagram/Facebook feed section** on the homepage plus share buttons on products and guides, so your in-store balloon work drives traffic back.
4. **Abandoned-cart reminder email** for people who reach checkout and leave.

## Suggested order

1. Product-page and category SEO fixes plus the guides hub and occasion/local pages (biggest lever — Google already shows you 28,000 times a month).
2. Engagement work: recently viewed, favorites, bundles, trust block, faster checkout path.
3. Email and social.

## Technical notes

- New pages are React routes with `SEO.tsx` metadata plus JSON-LD (Product, LocalBusiness, FAQPage, BreadcrumbList, ItemList).
- Favorites/recently-viewed: local storage for guests, a small `favorites` table with row-level security for signed-in users.
- Back-in-stock and abandoned-cart use existing backend functions and the current email setup; both need scheduled jobs.
- Product/category copy uses the AI description pipeline already in place, written to the site only (not pushed to WooCommerce).
- Per-page social previews and crawler-visible content would improve further with server-side rendering; the app can get that by upgrading to Lovable's latest template — [what the upgrade gives you](https://lovable.dev/blog/building-apps-using-tanstack-start). Not required for anything above.
- Everything ships behind the existing publish flow; results in Search Console typically take 2–4 weeks to show.

## What I need from you

- Confirm your Google Business Profile hours/services so the site matches exactly.
- A few real photos of in-store balloon arches/bouquets and the storefront for the new local pages.
