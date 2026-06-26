# Shop Page Redesign Plan

Goal: one reusable category-page template that cleanly separates **browsing** (move around the store) from **refining** (narrow this page), works the same across Costumes, Balloons, Party Supplies, Tableware, Seasonal, Themes, and Shop by Color, and feels great on mobile.

---

## 1. New page structure (desktop)

```text
Breadcrumbs
─────────────────────────────────────────────
CATEGORY HERO
  Title  ·  short description  ·  product count
  Popular quick links (chips: subcategories of THIS dept)
─────────────────────────────────────────────
STICKY SHOP TOOLBAR
  Showing 1–16 of N    [Search this category]    [Sort ▾]
─────────────────────────────────────────────
[ LEFT SIDEBAR ]                       [ PRODUCT GRID ]
  Shop by Category                       Active filter chips row
    Costumes                             4 / 3 / 2 / 2 columns
    Balloons                             Consistent card height
    Party Supplies                       "Choose Options" when variants
    Shop by Color                        "Quick Add" when simple
    Themes & Occasions
    Seasonal & Holiday

  Current Dept Subcategories
    (only the dept you're in)

  Refine Results
    Category-specific filters only
    (availability, price, color, size, etc.)
```

## 2. New page structure (mobile)

```text
Breadcrumbs
Category title + short desc
Horizontal scroll chips (subcategories)
Sticky toolbar: [Search] [Filter] [Sort]
Active filter chips
Product grid (2 col)
Bottom-drawer filter sheet:
  Category · Availability · Color · Size · Price · Theme · Type
  [Clear All]            [Show N Products]
```

No visible sidebar on mobile. Filters live in a bottom sheet.

---

## 3. Sidebar: kill the Browse/Refine tab toggle

Replace the tab switcher with two always-visible sections:

- **Shop by Category** — top-level departments only, plus current dept's subcategories expanded underneath.
- **Refine Results** — filters scoped to the current department (see §5).

## 4. Category hero with quick links

Per-department title, description, and chip set. Examples already specified by the user (Costumes / Balloons / Party Supplies / Tableware / Seasonal / Themes / Shop by Color). Driven by a small config map keyed by category slug, with sensible default for any uncategorized hub.

## 5. Category-specific filters

Filter list comes from a per-department config so customers only see what matters:

- **Balloons:** Type, Color, Size, Occasion, Inflation, Availability, Price
- **Party Supplies:** Type, Color, Theme, Occasion, Material, Pack Size, Price
- **Costumes:** Audience, Size, Type, Theme, Character, Price
- **Shop by Color:** Type, Color, Material, Pack Size, Price
- **Seasonal:** Holiday, Type, Color, Theme, Price

## 6. Sticky toolbar

Slim sticky row: count · search · sort (desktop) / search + filter + sort (mobile). Search placeholder changes per page ("Search in Costumes…", "Search balloons…", etc.).

## 7. Active filter chips

Row directly above the grid showing each active filter as a removable chip, plus **Clear All**.

## 8. Product card polish

- Uniform image aspect ratio (square), `object-cover`
- Name clamped to 2 lines
- Remove empty star ratings
- Stock badge inline near price
- Button: **Quick Add** for simple products, **Choose Options** for variable products
- Grid: 4 / 3 / 2 / 2 columns at lg / md / sm / xs

---

## Technical notes (for the dev side)

Files to edit / add:

- `src/pages/Shop.tsx` — orchestrate hero, toolbar, sidebar, grid; use new components.
- `src/components/shop/CategoryHero.tsx` *(new)* — title, desc, quick-link chips, count.
- `src/components/shop/ShopToolbar.tsx` *(new)* — sticky search + sort + (mobile) filter button.
- `src/components/shop/ShopSidebar.tsx` — drop tab toggle; render `<CategorySidebarSection />` + `<RefineSidebarSection />` stacked.
- `src/components/shop/ActiveFilterChips.tsx` *(new)* — render active filters from URL state.
- `src/components/shop/MobileFilterDrawer.tsx` *(new or refactor)* — bottom-sheet via shadcn `Sheet side="bottom"`.
- `src/components/shop/ProductCard.tsx` — uniform image, clamp name, kill empty stars, Quick Add vs Choose Options.
- `src/lib/shop/category-config.ts` *(new)* — single source of truth keyed by slug:
  ```ts
  { title, description, quickLinks: [...], filters: [...], searchPlaceholder }
  ```

State stays in URL params (already in place) so the toolbar, chips, sidebar, and drawer all read/write the same source.

No backend or WooCommerce changes. Business logic (fulfillment, bouquet rules, inflation) untouched.

---

## Rollout

1. Add `category-config.ts` + `CategoryHero` + `ShopToolbar` + `ActiveFilterChips`.
2. Refactor `ShopSidebar` (remove tab toggle, split into two sections, scope subcategories to current dept).
3. Build `MobileFilterDrawer` and wire toolbar buttons.
4. Polish `ProductCard` (uniform images, kill empty stars, Quick Add vs Choose Options).
5. Verify on Shop root, a department (Balloons), a subcategory (Latex), and mobile viewport via Playwright screenshots.
