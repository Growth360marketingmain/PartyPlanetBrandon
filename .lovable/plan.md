# High-quality site search

Today the search bar only matches a product's name or item number with a plain "contains this text" check. There is no ranking, no typo tolerance, no way to find things by category, theme, colour, character or brand, and the phone experience is a small dropdown. This plan rebuilds search inside your own database — no extra service, no extra cost.

## What shoppers will get

**Smarter matching**
- Results are ranked by relevance: exact name match first, then starts-with, then word matches, then close-but-not-exact.
- Typo tolerance built in, so "spidermn", "ballons", "haloween" and "pinata" still find the right products.
- Search understands your catalog language: "mylar" finds foil, "18 inch" finds 18", "bday" finds birthday, "helium" surfaces balloon products.
- Multi-word searches work in any order ("gold number balloon 5").
- Searching a theme, character, colour, holiday, brand or category name finds the matching products even when those words are not in the product title.
- Item numbers / SKUs still work, including partial ones.
- Product descriptions are included in the search text automatically, so the moment descriptions get filled in they improve results without further work.
- In-stock products rank above out-of-stock ones; best sellers get a small boost.

**Better search page**
- Result count, relevance sorting, and quick filter chips: category, price range, in stock only, colour.
- "Did you mean…" and, when a search returns nothing, closest alternatives instead of a dead end.
- Matching category pages shown above products (searching "baby shower" offers the category as well as items).
- Helpful pages (size guide, delivery, colour chart, FAQs, balloon menu) can be returned when relevant.

**Phone experience**
- Tapping search opens a full-screen search screen with large, tappable results instead of a cramped dropdown.
- Voice search via the mic, using the phone's built-in speech recognition (works on Chrome/Safari; the button hides where unsupported).
- Before typing: their recent searches plus popular searches on the site.
- The same filter chips available on the results screen.

## How it will be built

1. **Search index in the database**
   - Populate and maintain the existing unused `search_text` column on `products` as a weighted full-text index: name (highest weight), SKU/brand, then categories, theme, character, licence, colour, occasion, holiday, tags, then short/AI description (lowest).
   - Maintain it with a database trigger so every WooCommerce sync and webhook update keeps it current; one backfill pass over the ~10.7k existing products.
   - Add the missing GIN indexes needed for fast ranked search and fuzzy name matching (the trigram index on name already exists).

2. **Ranked search function**
   - A single database function `search_products(query, filters, sort, page)` that combines full-text rank, prefix/exact-name boosts, trigram similarity for typos, and in-stock/best-seller boosts, returning both results and total count.
   - `products-list` gains a `search` path that calls this function instead of the current chained `ilike` filters, keeping all existing category/facet/price filters and the current visibility rules (hidden builder products, unpublished items).
   - Synonym and typo dictionary lives in code (`src/lib/search/search-utils.ts` expanded, plus a server-side copy) so the query is expanded before it hits the database.

3. **Frontend**
   - `LiveSearch.tsx`: relevance-ordered suggestions, category and page suggestions, keyboard navigation kept, mic button, recent + popular searches.
   - New mobile full-screen search overlay component reused by the header and the mobile tab bar.
   - `Search.tsx`: filter chips, category results block, no-result recovery.
   - Popular searches derived from a small `search_queries` log table (query text and timestamp only, no personal data).

4. **Verification**
   - Playwright checks on desktop and mobile viewports for a set of real queries: "spiderman", "ballons", "18 inch gold", a real SKU, "baby shower", "pinata", plus an intentional typo.

## Technical notes

- Migration: `search_text` weighted `tsvector` + trigger + backfill; GIN indexes on `search_text` and trigram on `sku`; `search_products` RPC (security definer, storefront visibility enforced inside); `search_queries` table with insert-only access for the storefront and read restricted to admins.
- Edge function: `supabase/functions/products-list/index.ts` gains an RPC-backed search branch; response shape unchanged so existing hooks keep working.
- Frontend: `src/components/search/LiveSearch.tsx`, new `MobileSearchOverlay.tsx`, `src/pages/Search.tsx`, `src/lib/search/*`, `src/components/nav/MobileTabBar.tsx`.
- Voice input uses the Web Speech API with graceful fallback; no third-party service.
- No change to WooCommerce sync logic beyond the trigger keeping the index fresh.
