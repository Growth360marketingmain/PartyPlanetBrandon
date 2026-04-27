## Goal

Make every category, subcategory, and collection page feel like a Fortune-500 / Shopify-Plus storefront. One reusable template system so 13,000 WooCommerce products land into consistent, premium pages — no one-off layouts.

---

## What you'll get

**1. A single reusable PLP template** that powers:
- L1 category pages (e.g. `/category/costumes`)
- L2/L3 subcategory pages (e.g. `/category/halloween-costumes`)
- Collection pages (e.g. `/collections/new-arrivals`, `/collections/bestsellers`)
- Search results

**2. Pluggable, premium content sections** dropped into any page via config:
- Editorial hero (full-bleed or split)
- Subcategory rail (image-led tiles)
- Collections intro / story block
- Image-text feature blocks (lifestyle imagery + copy)
- Trust / eco / shipping highlights strip
- "Shop the look" / curated picks rail
- Newsletter / community CTA band

**3. Upgraded product card** — tighter spacing, richer variant indicators (color swatches with overflow count, size pills, "+N more"), inline quick-add with size picker popover, low-stock + free-shipping badges, refined typography hierarchy.

**4. Polished PLP shell** — sticky filter rail with cleaner grouping, filter pill bar above grid, sort dropdown styled like Shopify Plus, results count + breadcrumbs in a unified toolbar, smoother density toggle, skeleton loading states.

---

## Architecture

```text
src/components/plp/
  PLPTemplate.tsx          ← orchestrator (hero + sections + grid)
  PLPToolbar.tsx           ← sort, density, filter trigger, count
  PLPFilterRail.tsx        ← redesigned sidebar (replaces current)
  PLPFilterChips.tsx       ← active-filter pills + clear-all
  PLPGrid.tsx              ← responsive grid with skeletons
  PLPEmptyState.tsx        ← polished no-results + suggestions

src/components/sections/
  EditorialHero.tsx        ← variant: split | full-bleed | minimal
  CollectionIntro.tsx      ← eyebrow + headline + paragraph + CTA
  ImageTextBlock.tsx       ← reversible 2-col image + copy
  TrustHighlights.tsx      ← 4-up icon strip (eco, shipping, returns, support)
  EcoStorySection.tsx      ← branded sustainability band
  ShopTheLook.tsx          ← horizontal product rail
  CommunityCTA.tsx         ← newsletter / social band

src/components/product/
  ProductCardPremium.tsx   ← upgraded (variants, quick-add popover)
  QuickAddPopover.tsx      ← size/variant picker on quick add
  VariantSwatches.tsx      ← reusable swatch row + overflow

src/config/
  pageTemplates.ts         ← per-slug section recipes
  collectionMeta.ts        ← hero + sections for collection pages
```

### How pages compose

Each page (Category / Collection / Search) becomes ~30 lines:

```tsx
<PLPTemplate
  hero={<EditorialHero variant="split" {...heroProps} />}
  sections={[
    <SubcategoryRail … />,
    <CollectionIntro … />,
    <TrustHighlights />,
  ]}
  products={visibleProducts}
  filters={filterProps}
/>
```

Section recipes live in `pageTemplates.ts`, keyed by slug, with sensible defaults so any new WooCommerce category auto-gets a polished page even without a custom recipe.

---

## Concrete changes per page type

**L1 Category page** (`/category/costumes`)
- Full-bleed editorial hero with category accent gradient + lifestyle image
- Subcategory rail (already exists — restyled with larger tiles, hover lift)
- "Shop by occasion / theme" curated rail (uses tags)
- PLP toolbar + filter rail + grid
- Trust highlights strip below grid
- Recently viewed rail

**L2/L3 Subcategory page** (`/category/halloween-costumes`)
- Slim hero with parent breadcrumb + back link + lifestyle image strip
- Optional sub-subcategory rail
- Filter chips bar prominent (since users came here with intent)
- PLP grid
- Image-text "care guide / how to style" block if metadata exists
- Recently viewed rail

**Collection page** (`/collections/new-arrivals`)
- Editorial hero variant (full-bleed, no breadcrumb chrome)
- Collection intro section (story / why)
- PLP grid (no filter rail by default — toggle via config)
- Image-text feature block
- Community CTA band

---

## Product card upgrades

Visible deltas vs. current card:
- Title: clamp 2 lines, tighter leading, slightly larger on desktop
- Brand eyebrow: smaller, more letter-spacing
- Color swatches: bigger (4.5px → 6px), proper hover ring, "+N" chip
- New: size pills row (XS S M L XL) when product has size variants — greyed if OOS
- New: stock indicator ("Only 3 left", "In stock") when low
- New: "Free shipping" micro-badge when eligible
- Quick add: opens compact popover with size/variant selector instead of straight-add (when variants exist); straight-add otherwise
- Compare-at price: same line, refined typography, sale % chip moved to bottom-right of image
- Wishlist heart: stays top-right, animates on toggle
- Card hover: subtle 4px lift + soft shadow (already wired, will tune)

---

## Filter shell upgrades

- Group filters into collapsible accordions (Price, Color, Size, Brand, Rating, Features) — default-open for top 3
- Color filter shows actual swatches, not text
- Size filter shows pill grid, not checkboxes
- Sticky "Apply" bar on mobile sheet
- Filter chip bar above grid stays — restyled with brand-accent on hover
- Sort dropdown: custom-styled with subtle icon per sort option

---

## Files

**Created**
- `src/components/plp/PLPTemplate.tsx`
- `src/components/plp/PLPToolbar.tsx`
- `src/components/plp/PLPFilterRail.tsx`
- `src/components/plp/PLPFilterChips.tsx`
- `src/components/plp/PLPGrid.tsx`
- `src/components/plp/PLPEmptyState.tsx`
- `src/components/sections/EditorialHero.tsx`
- `src/components/sections/CollectionIntro.tsx`
- `src/components/sections/ImageTextBlock.tsx`
- `src/components/sections/TrustHighlights.tsx`
- `src/components/sections/EcoStorySection.tsx`
- `src/components/sections/ShopTheLook.tsx`
- `src/components/sections/CommunityCTA.tsx`
- `src/components/product/QuickAddPopover.tsx`
- `src/components/product/VariantSwatches.tsx`
- `src/config/pageTemplates.ts`
- `src/config/collectionMeta.ts`

**Edited**
- `src/components/product/ProductCardPremium.tsx` — variant indicators, quick-add popover, low-stock, typography
- `src/components/CategoryFilterSidebar.tsx` — re-skinned via new PLPFilterRail (kept as re-export shim for compatibility)
- `src/pages/Category.tsx` — slim down to use `<PLPTemplate />`
- `src/pages/Collection.tsx` — full premium template instead of empty state
- `src/pages/Search.tsx` — adopt `<PLPTemplate />` (no hero, no sections)
- `src/index.css` — a few new utility classes (`.section-band`, `.editorial-shadow`, refined `.card-lift`)
- `src/config/categoryMeta.ts` — extend with `sections?: TemplateSectionId[]` for per-category recipes

No routes change. No data shape change. Card API stays backward-compatible.

---

## Out of scope (call out separately if you want them)

- Wiring real WooCommerce data (separate phase)
- Mega-menu redesign (separate request)
- PDP redesign (already polished previously)
- Internationalization / currency switching
