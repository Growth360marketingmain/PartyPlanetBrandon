# Cleaner, more reliable product filters, buttons, and search

Goal: on phone, tablet, and desktop, shoppers can narrow any list quickly, see what's applied, and find products without guessing.

## What's wrong today (verified in the code)

1. **Search results have no filters at all.** The search page only offers a sort dropdown — no price, no color/size/theme, no in-stock toggle, and no category narrowing.
2. **Search only shows the first 48 products.** There is no paging on the search page, so a search like "balloons" (about 965 matches) hides almost everything.
3. **The main Shop page ("all products") only offers color and price.** Because no category is selected there, the filter list falls back to a minimal default.
4. **Filters are limited by a hand-written per-category list.** Any category not on that list drops to color + price only, so many category pages look "unfiltered".
5. **There is no "In stock only" filter anywhere**, even though the sidebar promises to narrow by availability. Availability is only a sort option today.
6. **Mobile has no quick filters.** Everything is buried behind one "Filter" button, and the result count is hidden on small screens, so it's unclear whether a filter did anything.

## What we'll build

**Search page gets the full filtering experience**
- Same filter panel as Shop: desktop sidebar, mobile/tablet bottom sheet with "Clear all" and "Show N products".
- Filters reflect the search results (counts recalculated as choices are made).
- Price range, On sale, In stock only, plus color/size/theme/character-type filters where the results support them.
- Category narrowing chips ("only show Balloons", "only show Costumes") built from the matching results.
- Paging with the same numbered pager the Shop uses, plus a "Showing X–Y of Z" line, so all results are reachable.
- Sort control matches Shop's styling instead of a bare dropdown.

**Filters available on every list, not just curated categories**
- Replace the "only these categories get filters" rule with a smarter default: show any filter that actually has two or more real options in the current results, ordered consistently (Price, Availability, Color, Size, Theme/Character, Type, Material, Pack count, Age, Gender).
- Keep the existing hand-tuned lists as an override where they exist (for example latex sizes) so nothing curated regresses.
- The main Shop page gets the same treatment, so "all products" is browsable by color, size, price, availability and type.

**New "In stock only" filter**
- Added to the filter panel and honored by the product query on both Shop and Search, plus reflected in the URL so filtered links can be shared.

**Cleaner, easier controls on all three screen sizes**
- A horizontal quick-filter chip row above results on mobile/tablet (top filters for the current list, plus "Filters" for everything else), scrollable, with clear selected states.
- Applied filters shown as removable chips above the grid on every size, not just inside the desktop sidebar.
- Result count always visible, including on phones, and a light "updating" state so shoppers see a filter took effect.
- Larger tap targets, consistent pill buttons, and one visual style shared by sort, per-page, view toggle, and filter buttons.
- Sticky footer on the mobile sheet stays reachable; filter groups collapse with the most useful ones open by default.

**More reliable behavior**
- Filters that would return zero products are shown as disabled with a 0 count instead of leading to an empty page.
- Changing a filter resets to page 1 and keeps scroll position near the results.
- Clearing filters restores the full list without a page reload; URLs with filters keep working when shared or refreshed.
- If filter data fails to load, results still render with sort and paging (no blank sidebar blocking the page).

## Technical notes

- `src/pages/Search.tsx`: adopt `ShopSidebar` + `FilterDrawer` + `ShopToolbar` + `NumberedPagination`; wire `useCategoryFacets({ search, selected, ... })` (the `category-facets` function already accepts `q`) and pass facet/price/stock params into `useDbProducts`; keep URL sync for `q`, `sort`, `page`, `f_*`, `min`, `max`, `sale`, `stock`.
- `src/config/categoryFilterRules.ts`: keep as override; add a generic fallback so unlisted categories and `/shop` root receive data-driven facets rather than `DEFAULT_RULES`.
- `DynamicFilterSidebar`: extend `DynamicFiltersState` with `inStockOnly`; render availability toggle; disabled zero-count options; default-open groups.
- `supabase/functions/products-list/index.ts`: accept `in_stock=1` (filter `stock_status`), include it in the cache key; `category-facets` counts respect it too.
- New shared quick-chip component used by Shop and Search; `ActiveFilterChips` promoted above the grid at all breakpoints.
- Desktop layout and existing styling language stay as they are; changes are additive plus spacing/tap-target polish.

## Verification

- TypeScript check, existing tests, and `deno check` on both edge functions.
- Browser pass at 390px, 768px, 1024px and 1440px on `/shop`, a category page, `/shop/balloons/latex`, and `/search?q=balloons`: apply/remove filters, page deep into results, share a filtered URL, and confirm counts match the grid.
