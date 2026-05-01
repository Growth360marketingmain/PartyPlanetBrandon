## Shop Page Refinement — Real WooCommerce Taxonomy

Wire your full Party Planet category tree into a single shared data source, then surface it in two places: the Shop page sidebar (PLP) and the header mega menu. Both stay in sync because they read from the same file.

---

### 1. Single source of truth for the catalog

Create `src/config/catalog.ts` holding the full taxonomy as a typed nested tree:

```ts
type Category = {
  slug: string;
  name: string;
  href: string;        // /shop/{slug}
  featured?: boolean;  // appears in hero rail
  emoji?: string;      // for mega menu chips
  children?: Category[];
};
```

All 8 top-levels and ~120 subcategories from your list, preserving the 3-level depth (e.g. `themes-occasions → graduation → highschool → armwood`).

The "Shop by Color" group is **removed from the category tree** and lifted into a separate `COLOR_FILTERS` array (with hex values) so it can live in the filter sidebar as swatches on every PLP.

### 2. Shop page sidebar — collapsible accordion

Rebuild `src/components/shop/CategorySidebar.tsx` using `Accordion` from shadcn:

- Top-level categories rendered as accordion triggers (chevron, count of children).
- Expanding reveals direct children. If a child also has children (e.g. *Graduation → Highschool*), it nests one more accordion level inside.
- Active branch (based on current route) auto-opens via `defaultValue`.
- Sticky on desktop (`lg:sticky lg:top-24`); on mobile collapses behind a "Filters & categories" Sheet drawer.
- Subtle hover: sage indent line on the active item, no heavy borders.

### 3. Hero category rail — featured tiles

Replace the existing `CategoryCardsRail` on the Shop page with a 6-tile editorial rail above the grid:

```text
┌──────────┬──────────┬──────────┬──────────┬──────────┬──────────┐
│ Balloons │ Birthdays│ Costumes │ Seasonal │  Party   │ Themes & │
│          │          │          │          │ Supplies │Occasions │
└──────────┴──────────┴──────────┴──────────┴──────────┴──────────┘
```

Each tile: pastel gradient background, large icon/illustration, title in Fraunces, a 3-keyword hint (e.g. *"Latex · Foil · Numbered"*), arrow chip on hover, links to that category PLP. Reuses the styling language already established on the homepage.

### 4. Filter sidebar additions

Below the categories block, the filter card gains:
- **Color** — swatch grid using `COLOR_FILTERS` (Bermuda Blue, Burgundy, Rose Gold, etc. with their actual hex). Multi-select chip behavior, ring on selected.
- **Price** — existing slider, kept.
- **Availability** — In stock toggle, kept.
- **Clear all** — pill at top when any filter is active.

### 5. Header mega menu

Refactor `src/components/MegaMenu.tsx` so it reads from the same `catalog.ts`:

- Header nav shows the 8 top-level categories (or the 6 featured + "All Categories" link if 8 is too many for the bar).
- Hovering opens a full-width panel with up to 4 columns:
  - Columns auto-distribute the children of that category.
  - Deeper subcategories (3rd level) shown as small muted text under each parent.
  - One column reserved for a featured promo tile (e.g. "New for 2026" / current seasonal push).
- Mobile: drawer with the same accordion component as the sidebar — same data, same UX.

### 6. Routing

`Shop.tsx` already exists. Add:
- `/shop/:categorySlug` and `/shop/:categorySlug/:subSlug` and `/shop/:categorySlug/:subSlug/:leafSlug` — all render the same `Shop` page component, scoped by the route params.
- Breadcrumbs at the top of the PLP show the active path (Home / Shop / Themes & Occasions / Graduation / Highschool / Armwood).
- Page title + intro paragraph come from the matched category's metadata (you can edit per category later).

### 7. What I'm intentionally **not** changing this round

- Product card design (already premium).
- Cart drawer / checkout.
- PDP.
- The actual product data layer (still mocked) — when you connect Woo, only the data hook changes, the UI stays.

---

### Technical notes

- `catalog.ts` exports `CATALOG` (tree), `FEATURED_CATEGORIES` (slug list), `COLOR_FILTERS`, and helper `findCategoryBySlugPath(path[])`.
- Active-route detection uses `useLocation()` so both sidebar and breadcrumbs derive from one source.
- All routes (`/shop/:slug/...`) are added to `App.tsx` as a single route with optional segments via a splat (`/shop/*`) so we don't have to enumerate three separate route patterns.
- Mega menu hover intent (90ms) and keyboard nav already implemented earlier — preserved.
- No backend work yet. When Woo goes live, the categories can either stay in `catalog.ts` (curated, fast, editorial control) or be hydrated from `wc/v3/products/categories` — your call later.

---

**Ready to build?** Approve and I'll ship it in one pass.