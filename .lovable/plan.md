
## Goal

Treat the current filter sidebar as broken. Rebuild it so it is category-aware, never cuts off, stays sticky on desktop, becomes a true bottom drawer on mobile/tablet, and looks premium across the entire shop.

## What changes

### 1. Category-aware filter sourcing (data layer)

Move the source of truth from raw Woo attributes to the cleaned product fields in `products_clean`. The `category-facets` edge function already reads `v_storefront_products`; expand it to:

- Build every facet from `clean_*` columns first: `clean_product_type`, `clean_color_family`, `clean_theme`, `clean_occasion`, `clean_character`, `clean_audience`, `clean_size`, `clean_material`, `clean_pack_size`, `clean_balloon_type`, `clean_balloon_size`, `clean_holiday`, `clean_price_range`, `clean_availability_status`.
- For each candidate facet, run a real count against the current category's products and drop the facet entirely if zero products have a value.
- For each value inside a facet, drop the value if its count is zero (no "Pink (0)" leaks).
- Replace the static `categoryFilterRules.ts` allowlist with a smaller per-department spec (Balloons / Tableware / Costumes / Seasonal / Shop by Color / Themes / Birthdays) that lists which clean fields are eligible — the data still decides whether each one is actually shown.

Result: a category only shows filters with at least one matching product, and never shows filter values that return zero products.

### 2. Desktop sidebar rebuild

Replace `ShopSidebar.tsx` + `DynamicFilterSidebar.tsx` with a new premium sidebar:

- White card, rounded-2xl, light border, soft shadow, generous padding.
- Header: "Filters" title + active-count chip + "Clear all" (only when filters are active).
- Each filter group is an accordion with smooth open/close, clear label, product count per option, color swatches for color filters, inline search when >8 values.
- Selected state: filled chip / checked row with sage accent. Hover state distinct from selected state.
- Sidebar container: `sticky top-24`, `max-h: calc(100vh - 7rem)`, internal `overflow-y-auto` with a thin custom scrollbar. Accordion content lives inside that scroll container, so opening a long group never clips behind the footer or header.
- Z-index audited so the sticky page toolbar never overlaps the sidebar.

### 3. Mobile + tablet drawer rebuild

No sidebar under `lg`. Replace `FilterDrawer.tsx` with a premium bottom-sheet drawer:

- Triggered from the sticky toolbar's Filter button.
- Slides up from the bottom, rounded top corners, drag handle, "Filter Products" title, close button.
- Body: same accordion filter groups as desktop, fully scrollable, max-height `90vh`.
- Sticky footer with two large 44px+ buttons: "Clear all" (ghost) and "Show N products" (primary). Count updates live as filters change.
- Sort lives in a separate compact menu in the toolbar, not inside the drawer.

### 4. Active filter chips + empty state

- Above the product grid (desktop + mobile), render a chip row of every active filter with an × per chip and a final "Clear all".
- When filters return zero products: render `EmptyState` with "No products match these filters", "Clear filters" and "Back to category" CTAs.

### 5. Sort + product count

- Keep the existing `SortDropdown` in the toolbar (Featured, Newest, Price ↑/↓, In Stock first, Name A–Z). Never bury it inside the filter drawer.
- Toolbar shows "Showing X of Y" on desktop; mobile drawer button shows "Show N products".

### 6. Performance

- Debounce filter state → URL → fetch (already in place, keep at 200 ms).
- Memoize the facet → component map so the sidebar doesn't re-render on unrelated state changes.
- Edge function continues to cache per-cache-key for 120 s.

### 7. Site-wide reach

The new sidebar/drawer applies to every `/shop/*` route: shop root, departments, leaves, search, Shop by Color, themes, seasonal — all already use `Shop.tsx`, so changes propagate automatically.

## Technical layout

```text
src/components/shop/
  ShopSidebar.tsx            (rewrite — premium card + sticky behavior)
  filters/
    DynamicFilterSidebar.tsx (rewrite — accordion groups + value rendering)
    FilterDrawer.tsx         (rewrite — bottom sheet with sticky footer)
    ActiveFilterChips.tsx    (polish styling)
    SortDropdown.tsx         (no change)
src/config/
  categoryFilterRules.ts     (slim per-department spec; data decides actual visibility)
supabase/functions/
  category-facets/index.ts   (prefer clean_* columns, drop zero-count facets + values)
```

No DB migration required — `products_clean` and `v_storefront_products` already exist.

## Out of scope

- WooCommerce changes.
- Product card layout.
- Bouquet builder.
- Checkout.

## Verification

After implementation I will load `/shop/balloons/latex`, `/shop/costumes`, `/shop/tableware`, `/shop/seasonal-holiday`, and `/shop/shop-by-color` in Playwright at 390 px and 1440 px to confirm: (a) only category-appropriate filters appear, (b) no zero-count values render, (c) desktop sidebar stays sticky and scrolls internally, (d) mobile drawer opens, scrolls, and the footer buttons stay pinned.
