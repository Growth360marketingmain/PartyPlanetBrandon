## Goal

The current category flow feels flat: a small heading, a generic grid of subcategory tiles with no imagery, basic product cards, and an abrupt jump to the PDP. We'll rebuild it to feel like a premium Shopify storefront (think Allbirds / Aritzia / Glossier) — editorial, image-led, calm, and confidently merchandised.

This is a **visual + structural** upgrade only. Filters, sort, search, and routing logic stay as-is.

---

## Pages affected

1. **Category landing (L1)** — `/category/costumes`, `/category/balloons`, etc. (top-level categories)
2. **Subcategory pages (L2/L3)** — `/category/costumes-womens`, etc.
3. **Product Detail Page** — `/product/:slug` (polish, not rebuild)
4. **Shared components** — premium product card, subcategory rail, category hero

---

## What changes

### 1. Editorial Category Hero (replaces today's plain `<h1>` block)

For **top-level** categories, render a full-bleed hero:

```text
┌────────────────────────────────────────────────────┐
│ [eyebrow]  CATEGORY                                │
│  Big Display Title (serif/display)                 │
│  Lifestyle imagery on right (or behind, gradient)  │
│  Description · 2 quick-shop chips · "234 items"    │
└────────────────────────────────────────────────────┘
```

- Pulls `image` + `tagline` from `categoryMeta.ts` (already exists)
- Subtle gradient overlay using the category's `accent` HSL token
- Quick-action chips: "Shop Bestsellers" / "New Arrivals" / "On Sale" — apply pre-set filters via URL params

For **sub-category** pages: a **slimmer hero** (no big image) — breadcrumbs + title + description + parent link, keeping focus on products.

### 2. Visual Subcategory Rail (replaces the cold tile grid)

Current: bordered text tiles in a 5-col grid.

New: a **horizontal scrollable image rail** (Shopify-style "shop the category"):

```text
┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐ →
│ img │ │ img │ │ img │ │ img │ │ img │
│ Men │ │Women│ │Kids │ │Hero │ │Horror│
└─────┘ └─────┘ └─────┘ └─────┘ └─────┘
```

- Square aspect, soft tinted background per category
- Snap scroll on mobile, grid wrap on desktop ≥lg
- Shows count of items in each subcategory
- Subtle hover lift + accent ring

### 3. Premium Product Card (`ProductCardPremium`)

Replace the inline card markup in `Category.tsx` and `Search.tsx` with a single shared component:

- Larger image area (4:5 aspect, not square) — more editorial
- Hover: secondary image swap (or zoom if only one)
- Quick-add button on hover (desktop) — uses default variant
- Quick wishlist heart (top-right, no shift)
- Color swatches preview (when product has color variants)
- Cleaner price treatment (compare-at price strikethrough, "Save $X" pill)
- Rating moved below name, smaller and lighter
- Smooth shadow on hover, no border bouncing

### 4. PLP shell polish

- Toolbar gets a left "View" toggle (4-col / 3-col grid density)
- Sort dropdown restyled as a clean ghost button with icon
- Active filter chips get color-coded by group
- Empty state gets an illustration + 3 popular category links
- Add a subtle results-count → loaded animation

### 5. PDP polish (no rebuild)

- Replace the truncated breadcrumb (only first slug) with the **full category trail** using `getCategoryPath`
- Add a top "← Back to {Category}" link above the gallery on mobile
- Restyle "Buy it now" to use brand sage gradient instead of inverted black
- Trust strip: replace 3 boxed cells with a single horizontal pill row (lighter feel)
- Add a "Recently viewed" rail at the bottom (localStorage-backed)
- Tighten the gallery → 5/12 + 7/12 split with sticky buy-box on lg+

### 6. Inter-page flow continuity

- Add `<RecentlyViewed />` rail to: PDP bottom + Category page bottom (when no filters active)
- Add a **"Shop by occasion"** strip on every L1 category landing (links to seasonal/themes) for cross-merchandising
- Cards everywhere route through one `productHref(p)` helper for consistent linking

---

## Technical Details

**New files:**
- `src/components/category/CategoryHero.tsx` — editorial hero (large variant)
- `src/components/category/SubcategoryRail.tsx` — image rail w/ snap scroll
- `src/components/category/QuickShopChips.tsx` — bestseller/new/sale shortcuts
- `src/components/product/ProductCardPremium.tsx` — shared card
- `src/components/product/RecentlyViewed.tsx` — localStorage rail
- `src/lib/recentlyViewed.ts` — small store (read/write, max 12)
- `src/lib/subcategoryImages.ts` — mapping subcategory slug → preview image (uses existing assets where possible, falls back to parent image with accent tint)

**Edited files:**
- `src/pages/Category.tsx` — swap hero + subcategory rail + card
- `src/pages/Search.tsx` — swap card
- `src/pages/Product.tsx` — full breadcrumb, sage gradient CTA, lighter trust strip, recently viewed
- `src/components/layout/PageHero.tsx` — keep for non-category pages (no change)
- `src/index.css` — add `--gradient-sage` token + `.card-lift` hover utility

**Design tokens added (`index.css`):**
```css
--gradient-sage: linear-gradient(135deg, hsl(var(--sage)), hsl(145 65% 38%));
--shadow-card: 0 1px 2px hsl(220 15% 20% / 0.04), 0 8px 24px -12px hsl(220 15% 20% / 0.12);
--shadow-card-hover: 0 4px 8px hsl(220 15% 20% / 0.06), 0 20px 40px -16px hsl(220 15% 20% / 0.18);
```
All wired into `tailwind.config.ts` so components stay token-driven (no hardcoded colors).

**Behavior preserved:**
- All existing filter / sort / URL-sync logic untouched
- All existing routes untouched
- Mock product schema untouched

---

## Out of scope (so we stay focused)

- WooCommerce wiring (that's Phase 8)
- Cart drawer, checkout, account flows
- Real product imagery (still placeholder until you wire WooCommerce)
- Adding new categories or restructuring the tree

---

## Outcome

Walking from `/category/costumes` → `costumes-womens` → a product will feel like one continuous, image-led, premium experience: editorial hero, beautiful subcategory rail, refined product cards with hover quick-add, then a polished PDP with proper breadcrumbs, a sage-branded CTA, and a recently-viewed rail tying everything together.

Approve and I'll switch to build mode and ship it in one pass.