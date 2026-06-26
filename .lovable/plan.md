# Mobile-First Responsive Rebuild

Goal: every section is intentionally designed at mobile, tablet, and desktop — not desktop squeezed down. Premium Shopify-quality feel on phones, especially.

## Global rules (locked, applied site-wide)

Breakpoints (Tailwind defaults — already match your spec):
- Mobile `< 640px` · Tablet `640–1023px` · Desktop `≥ 1024px` · Large `≥ 1280px`

Tokens to add as utility classes in `index.css` so every section pulls from one source:

```text
.page-x        px-4   md:px-6   lg:px-10
.section-y     py-8   md:py-14  lg:py-20
.card-gap      gap-3  md:gap-4  lg:gap-5
.tap           min-h-[44px] min-w-[44px]
```

Image ratios locked per section:
- Product card 1:1 · Category card 4:3 · Promo 4:3
- Hero desktop 16:9 · Hero mobile short banner (4:5 or 16:10)

Type scale (mobile / tablet / desktop):
- Hero `text-3xl / text-5xl / text-7xl`
- Section heading `text-2xl / text-3xl / text-4xl`
- Body `text-[15px] / text-base / text-base`
- Product title `text-[13px] / text-sm / text-sm`

No accidental horizontal scroll, no stretched images (always `object-cover` with a ratio box), no desktop mega menu on mobile, no sidebar filters under `lg`.

## Phased rollout (highest impact first, matches your list)

### Phase 1 — Header & mobile chrome
- Mobile: hamburger left, centered logo, search + cart right, full-width search bar slides under on tap; sticky `MobileTabBar` stays.
- Tablet: compact bar with persistent search input, cart, hamburger drawer (no mega menu).
- Desktop: existing nav + mega menu untouched.
- Kill any mega-menu rendering below `lg`.

### Phase 2 — Shop / category pages
- `ShopSidebar` becomes `lg:` only. Below `lg`: bottom-sheet `FilterDrawer` already exists — wire it as the only filter UI on mobile/tablet and add active-chip strip above the grid.
- Sticky mobile toolbar: Filters · Sort · result count collapsed.
- Hero/category banners shrink: `h-[180px] md:h-[260px] lg:h-[360px]`.
- Quick links rail stays horizontally scrollable on mobile (already done — verify spacing).

### Phase 3 — Product grid + product cards
- Grid: `grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5` everywhere (Shop, Search, Color pages, Theme pages, Seasonal).
- Card: locked 1:1 image, title clamp-2, price always visible, hide empty stars, hide category label below `md`, button `Add` vs `Choose Options` based on variation count, equal heights via flex.
- Replace any lingering `MobileProductCard` divergence so one card component renders responsively.

### Phase 4 — Hero & promo sections
- Homepage hero: separate mobile crop (short banner), single CTA, headline scales down per type scale above.
- Promo banners ("balloon guy" cards): stack vertically on mobile, 2-up tablet, 3-up desktop; consistent 4:3 ratios.

### Phase 5 — Category cards / rails
- `CategoryCardsRail`: horizontal scroll on mobile (already), 3-col tablet grid option on hub pages, 4–6 col desktop.
- `PopularCategories`: 2 cols mobile, 3 cols tablet, 4 cols desktop.

### Phase 6 — Filters & sort drawer polish
- Bottom sheet on mobile with rounded top, drag handle, sticky Apply/Reset footer.
- Active filter chips row above grid; tap chip to remove.
- Hide facets with zero matching products in current scope.

### Phase 7 — Cart / add-to-cart feedback
- Mobile: mini-toast (already wired) + brief cart-bump animation on the bottom-tab cart icon.
- Cart drawer: full-height sheet on mobile, side drawer on desktop (already mostly there — verify spacing + tap targets).

## QA pass (every phase ends with this)

Playwright screenshots at `375 · 430 · 768 · 1024 · 1440`. Each phase must pass:
- no horizontal scroll · all tap targets ≥ 44px · images not stretched · cards equal height · text doesn't overlap or clip · filter/menu open + close cleanly.

## Out of scope (won't touch)

- WooCommerce data, pricing, business rules (latex/mylar/bouquet logic stays as-is)
- Checkout step layouts (already redesigned recently)
- Admin pages
- Bouquet builder

## Suggested order of execution

Ship phase-by-phase so you can review each on real devices. I'd start **Phase 1 (header) + Phase 3 (product card unification) together** — they're decoupled and give the biggest visible lift, then move down the list.

---

**Want me to start with Phase 1 + 3, or a different starting pair? Or run all 7 phases straight through?**
