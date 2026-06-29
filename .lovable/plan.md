## Overview
Upgrade the entire search experience across the site: the live dropdown, the dedicated /search results page, query speed, and result relevance.

## Phase 1 — Live Search Dropdown (Visual Quality)
Rebuild the dropdown to feel like a premium ecommerce quick-search panel.

- Larger product thumbnails (80×80 vs current 48×48) with generous padding and rounded corners.
- Richer product cards: show sale badge, in-stock indicator, category breadcrumb, and price with clear hierarchy.
- Category hits: visual row with icon, highlighted match, and full breadcrumb trail.
- Improved skeleton state with shimmer animation instead of plain pulse blocks.
- Better empty-state: larger illustration area, clearer copy, and instantly visible trending searches.
- Keyboard navigation: ArrowUp/ArrowDown cycles through results, Enter selects, Escape closes.
- A11y: proper aria-activedescendant and role/label improvements.

## Phase 2 — Dedicated Search Page (/search?q=...)
Make the full results page feel like a curated browsing experience, not a plain list.

- Prominent search bar with active-query chip and instant-clear.
- Results header: result count + sort dropdown (Relevance, Price Low/High, Newest, Rating).
- Grid view with the same premium product cards used on /shop (image, badges, rating, price, quick-add if feasible).
- "Did you mean?" suggestion row when zero results are found.
- Sticky "Popular right now" fallback section with visually distinct cards.
- Pagination or "Load more" at the bottom.

## Phase 3 — Search Speed & Performance
Cut perceived latency and reduce network churn.

- Pre-warm search index on first user interaction by prefetching the first page of results as soon as the input focuses.
- Debounce already exists at 150ms — verify it feels tight; drop to 120ms if safe.
- Add a tiny local result cache (LRU, 20 entries) so repeated identical queries don’t refetch.
- Abort in-flight requests when the query changes to avoid stale result flashes.

## Phase 4 — Search Accuracy & Relevance
Improve what shoppers actually find.

- Category-aware boosting: if a shopper types "bluey", surface the Bluey category first before individual products.
- Fuzzy prefix matching for category names (e.g., "grad" matches "graduation").
- Support keyword fallback on the results page: if no title matches, try tags/themes/character_name fields from the database.
- Normalize queries (strip extra spaces, lowercase, remove special chars) before sending to the API.
- Add a "Did you mean?" suggestion engine using a lightweight client-side typo map for common misspellings (e.g., "baloon" -> "balloon", "pinata" -> "piñata").

## Technical Notes
- Continue using the existing `products-list` edge function; improvements are primarily client-side and query-param tuning.
- Keep Tailwind-only styling; no new animation libraries.
- Reuse existing `ProductImage`, `Stars`, and `ShopProductCard` components where possible.

## Deliverables
1. Updated `LiveSearch.tsx` with premium dropdown, keyboard nav, and richer cards.
2. Updated `Search.tsx` with sort controls, better empty states, and premium grid.
3. New `search-cache.ts` utility for lightweight client-side query caching.
4. New `search-utils.ts` with normalization, fuzzy scoring, and typo suggestions.