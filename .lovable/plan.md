# Add "Recommended Products" Section

Add a new section directly under **Popular Categories** on the home page, modeled on the uploaded reference: a clean grid of product cards with a discount pill, optional "HOT" badge, product image, name, subcategory, star rating, and old/sale price.

## Layout

- Section heading: **"More recommended products"** (left-aligned, large bold).
- Grid: 2 cols (mobile) → 3 cols (sm) → 4 cols (md) → 6 cols (lg), matching the 12 cards in the reference.
- 12 products pulled from `PRODUCTS` (`src/lib/woo`), shuffled / mixed across categories so it feels curated.

## Card design (matches reference)

```text
┌─────────────────────────┐
│ [-15%]          [HOT]   │  ← green discount pill (top-left), red HOT badge (top-right, optional)
│                         │
│       [product img]     │
│                         │
│      Product Name       │
│      Subcategory        │
│        ★★★★☆            │  ← optional, only when reviewCount exists
│   $1,020.00  $918.00    │  ← old price (strikethrough, muted) + sale price (red, bold)
└─────────────────────────┘
```

- White card, soft rounded corners, subtle shadow + ring; lifts slightly on hover.
- Discount pill: rounded-full, `bg-logo-green` text white, e.g. "-15%".
- HOT badge: rounded `bg-logo-red` text white, only on a couple of items.
- Sale price uses `text-logo-red` (matches reference). Old price uses `line-through text-muted-foreground`.
- Entire card is a link to the product page.

## File changes

1. **New file** `src/components/RecommendedProducts.tsx`
   - Self-contained section component.
   - Picks 12 products from `PRODUCTS`, computes a fake "old price" if `salePrice` missing (e.g. price * 1.15 rounded) so the strikethrough always renders, and assigns a `-10% / -15% / -20%` pill based on the discount.
   - Marks 2 items as `hot`.

2. **Edit** `src/pages/Index.tsx`
   - Import `RecommendedProducts`.
   - Render it directly after `<PopularCategories />` and before the existing `ProductCategorySection` blocks.

## Styling notes

- Use semantic tokens only: `bg-card`, `text-foreground`, `text-muted-foreground`, `text-logo-red`, `bg-logo-green`, `bg-logo-red`, `ring-foreground/[0.06]`, `shadow-card` / `shadow-card-hover`.
- Reuse the `mx-auto max-w-[1450px] px-3 sm:px-4 md:px-6` container pattern used elsewhere on the home page so it visually aligns with surrounding sections.
- Section background: `bg-background` to blend with the page (the reference uses a light gray plate, but our cream background already provides contrast against white cards).

## Out of scope

- No new data layer / no Cloud changes — reuses existing static `PRODUCTS`.
- No "Add to cart" button on the card (reference doesn't show one); the whole card is a link.
- No carousel — just a responsive grid like the reference.
