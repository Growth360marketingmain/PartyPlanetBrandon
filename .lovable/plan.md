
# Premium Shop: Sidebar + Toolbar + Mega Nav

Three coordinated rebuilds wired to one URL-param state machine. All work is frontend/presentation — no schema or edge function changes. Existing data hooks (`useCategoryFacets`, `useDbProducts`, `useLiveWooCategories`) stay; we just rewire the UI on top of them.

---

## PART 1 — ShopSidebar (filters only)

### What changes
- Strip the `Browse Categories` block out of `ShopSidebar.tsx` entirely. Sidebar becomes filters-only.
- Active filter chips row pinned to the top (above accordions), with per-chip remove + "Clear all".
- Facet accordions: priority facets default-open; per-section open state persists in `localStorage`.
- Color → swatch grid, Price → dual-thumb shadcn `Slider` + numeric min/max inputs, On Sale / In Stock → toggle rows, Rating → "4★ & up" rows. Checkbox/chip lists already exist — keep but polish counts, hide zero-count values (config flag `HIDE_EMPTY_VALUES = true`).
- Sticky below header, internal scroll, thin scrollbar, skeleton loaders that reserve height (no CLS).
- Framer Motion accordion content (height + opacity, ~280ms, cubic-bezier(0.32,0.72,0,1)). Respect `prefers-reduced-motion`.

### Category-aware facet set
- Source of truth is `useCategoryFacets` (already returns DB-driven facets filtered by `categoryFilterRules`). Keep that and add a small `categoryFacetConfig` overlay that:
  - Reorders facets per top-level hub (balloons: Color → Size → Material → Shape → Theme; costumes: Size → Character → Age → Gender; tableware: Color → Theme → Piece Count → Material).
  - Adds a `universal` set (Price, On Sale, In Stock, Rating) appended at the bottom for every category.
- Facets and values with zero counts are dropped (toggleable later).

### Mobile
- Sidebar hidden; `FilterDrawer` (already a bottom sheet) gets the same new chip header, drag handle, sticky footer with "Clear all" + "Show N products" (already present — polish + wire chip header).

---

## PART 2 — Sticky Product Toolbar

New component `src/components/shop/ProductToolbar.tsx` replacing the current inline toolbar block in `Shop.tsx`.

### Layout
```text
[ Home / Balloons / Latex ]                         [ Filters (mobile) ]
[ H1 Latex Balloons ]  Showing 1–16 of 312    [ All Categories ▾ ] [ Sort: Featured ▾ ]
```

### Controls
- **SortDropdown** — keep existing component, expand options: Featured, Best Selling, Newest, Price ↑, Price ↓, Name A–Z, Top Rated. Selected label reflected in the trigger; writes `?sort=`.
- **CategoryCommandMenu** (new) — shadcn `Popover` + `Command` (Combobox pattern):
  - Search input fuzzy-filters all ~185 categories.
  - `CommandGroup` per top hub, children grouped under parent, scrollable max-h.
  - Each row: category name + product count badge.
  - Current category highlighted with a check.
  - Selection → `navigate(categoryHref(...path))`, clears filters.
  - On mobile (`useIsMobile`) opens as `Sheet` instead of Popover.
- Mobile-only `FilterDrawer` trigger with active-count badge (already exists, move into toolbar).

### Sticky condense behavior
- New hook `useStickyCondense(thresholdPx)` returns `condensed: boolean` once user scrolls past the grid top.
- Toolbar animates padding + adds backdrop blur/shadow when `condensed` is true (~180ms).

---

## PART 3 — Mega Navigation

Refactor `GroupedShopNavBar.tsx` on top of shadcn `NavigationMenu` while keeping the live Woo category tree.

### Desktop
- shadcn `NavigationMenu` for proper ARIA, roving tabindex, and Escape handling out of the box.
- Custom intent-aware hover: keep current open/close delays but add a "safe triangle" hover bridge (`useSafeTriangle` hook) so diagonal cursor travel to the panel doesn't close it.
- Mega panel: 3–4 column grid (existing) + entrance animation (fade + 4px translateY, 200ms). Active hub gets sage underline indicator.
- Featured tile on the right column with promo image + "Shop the [Hub] Collection" CTA (already partly there — promote into a reusable `<MegaFeaturedTile>`).

### Mobile
- New `MobileNavDrawer.tsx` using shadcn `Sheet` + nested `Accordion`. Tapping a parent expands children inline. Includes search, account, cart inside drawer. Locks body scroll; closes on route change. Replaces current `MobileNav.tsx` hook-up in Header for the hamburger surface.

### Sticky header condense
- Header gets `useStickyCondense` too: reduce vertical padding + add bottom shadow once scrolled.

---

## Shared infrastructure

New hooks under `src/hooks/`:
- `useFilterState()` — single owner of filter/sort/search/page URL serialization. Replaces the inline `useState` + multiple effects in `Shop.tsx`. Debounces writes (~250ms for sliders/search). Back/forward restores exact state.
- `useStickyCondense(thresholdPx)` — IntersectionObserver-based.
- `useSafeTriangle()` — pointer geometry for mega menu hover bridge.
- `useMediaQuery(query)` — light wrapper (use the existing `useIsMobile` where it fits).

New components:
- `src/components/shop/ProductToolbar.tsx`
- `src/components/shop/filters/CategoryCommandMenu.tsx`
- `src/components/shop/filters/ActiveFilterChips.tsx` — already exists; enhance with framer-motion `layout` + per-chip remove animation.
- `src/components/nav/MobileNavDrawer.tsx`
- `src/components/nav/MegaFeaturedTile.tsx`

Updated:
- `src/components/shop/ShopSidebar.tsx` — strip category browser, mount `ActiveFilterChips` at top.
- `src/components/shop/filters/DynamicFilterSidebar.tsx` — framer-motion accordion content, swatch/slider/toggle/rating renderers.
- `src/components/shop/filters/FilterDrawer.tsx` — chip header, lock body scroll.
- `src/components/nav/GroupedShopNavBar.tsx` — port to `NavigationMenu` + safe triangle.
- `src/components/Header.tsx` — sticky condense + hamburger wiring.
- `src/pages/Shop.tsx` — replace inline toolbar with `<ProductToolbar />`, replace inline filter/url effects with `useFilterState()`.

Animation tokens (new `src/lib/motion.ts`): `EASE = [0.32, 0.72, 0, 1]`, `DUR_FAST = 0.18`, `DUR_BASE = 0.28`. Used across accordions, chips, mega menu, condense.

Install `framer-motion` (already a peer of many shadcn examples; verify in `package.json` and add if missing).

---

## What's NOT in scope
- No backend / RLS / edge function changes.
- No changes to product data shape, cart, checkout, bouquet rules, or fulfillment logic.
- Existing memorized rules (latex bag-only, mylar inflation selector, no free shipping, bouquets local-only) are untouched.
