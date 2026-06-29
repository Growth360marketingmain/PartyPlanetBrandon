## Goal

Add a new route `/shop-v2` that mirrors the Woodmart shop layout from the pasted reference — without touching the existing `/shop` and `/shop/:slug` pages. Once approved, this becomes the new shop page.

## Page structure (top to bottom)

```text
┌───────────────────────────────────────────────┐
│ Page title "Shop" + breadcrumb (Home / Shop)  │
├───────────────────────────────────────────────┤
│ Top category grid — live top-level Woo cats   │
│  (horizontal scroll on mobile, 6-col desktop) │
├──────────┬────────────────────────────────────┤
│          │ Toolbar:                           │
│ Filter   │  • result count "Showing X–Y of N" │
│ sidebar  │  • per-page (16/32/64)             │
│ (sticky) │  • grid / list view toggle         │
│          │  • sort dropdown                   │
│          ├────────────────────────────────────┤
│          │ Product grid OR list               │
│          │  card: image, categories eyebrow,  │
│          │  title, price, wishlist, qty +     │
│          │  add-to-cart / read-more           │
│          ├────────────────────────────────────┤
│          │ Numbered pagination                │
└──────────┴────────────────────────────────────┘
│ Trust / content strip                          │
│  (free local pickup · live inventory · etc.)   │
└───────────────────────────────────────────────┘
```

Mobile: top cat grid scrolls horizontally; sidebar collapses into the existing `FilterDrawer` triggered by a "Filters" button in the toolbar; list view auto-uses compact rows.

## What gets reused

- `useDbProducts` for product list, count, sort, page size
- `useLiveWooCategories` for the top category grid
- `DynamicFilterSidebar` (desktop sticky panel) and `FilterDrawer` (mobile)
- `SortDropdown`, `NumberedPagination`, `Breadcrumbs`, `ProductImage`, `StockBadge`, `Stars`, cart store, `decodeEntities`

## New components (under `src/components/shop/v2/`)

- `ShopV2Header.tsx` — title + breadcrumb + result eyebrow
- `TopCategoryGrid.tsx` — live top-level Woo cats, square image tiles with name underneath; horizontal-scroll on mobile, 6-up grid on `md+`
- `ProductToolbarV2.tsx` — result count, per-page (16/32/64), grid/list toggle, sort, mobile "Filters" button
- `ProductCardV2.tsx` — card with image, category eyebrow, title, price, wishlist heart, qty stepper, Add to cart (or "Read more" when sold out / call-to-order / requires options)
- `ProductRowV2.tsx` — list-view row variant (image left, content right, qty + add on the right)
- `TrustStrip.tsx` — 3–4 icon/label blocks (Local pickup, Real-time stock, Secure checkout, Call to order)

## New page

- `src/pages/ShopV2.tsx` — orchestrates the above using `useDbProducts({ pageSize, sort, page, filters })` and view-mode state held locally; URL params for `page`, `sort`, `per_page`, `view`.
- Route added in `src/App.tsx`: `<Route path="/shop-v2" element={<ShopV2 />} />`.

## Data + behavior

- Per-page selector updates `useDbProducts` page size (16/32/64) and resets to page 1.
- Sort: Default, Price ↑, Price ↓, Newest, Best selling (maps to existing sort keys).
- Grid/list toggle persisted to `localStorage` (`pp-shop-v2-view`).
- Quantity stepper on each card; "Add to cart" respects existing rules — virtual-group / customizable / multi-size / mylar products show "Choose options" linking to PDP; call-to-order slugs show "Call to order"; sold-out shows disabled state.
- All names/categories run through `decodeEntities` before render.
- No new tables, edge functions, or schema changes.

## Out of scope for this round

- Replacing the existing `/shop` route
- Changes to PDP, cart, checkout, mobile bottom nav, or admin
- New Woo or Supabase code paths

After you approve the layout I'll wire it in place of the current Shop page (or keep both, your call).
