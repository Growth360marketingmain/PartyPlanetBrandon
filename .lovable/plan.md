## Restructure category navigation

Make the catalog easier to slice without changing the underlying WooCommerce taxonomy. Three parallel changes.

---

### 1. `src/config/catalog.ts` (foundation) — DONE

Already committed in this turn:

- Added `mode: "type" | "occasion"` to top-level Category type, tagged each:
  - **Type**: Balloons, Costumes, Party Supplies, Custom Printing
  - **Occasion**: Birthdays, Seasonal, Themes & Occasions
- Added `pinned?: boolean` on children. Pinned ~10 children per top-level (e.g. Bluey, Mario, Barbie under Birthdays; Halloween, Christmas, Easter under Seasonal). Un-pinned children appear behind the "View all" link in the mega menu only.
- Removed `mens` / `womens` / `kids` subtrees from Costumes (they're now a filter, not a category branch). Kept `theme`, `superheroes`, `horror-scary`, `accessories`, `funny`, `beach-tropical`, `movie-tv`.
- Added `AUDIENCE_FILTERS` constant (Men's, Women's, Kids, Plus Size).
- Added helpers: `getCategoriesByMode()`, `pinnedChildren()`, `isCostumesPath()`.

---

### 2. `src/components/shop/CategorySidebar.tsx` — Two-mode + search

Restructure to:

```text
┌─────────────────────────────┐
│ Categories            All → │
├─────────────────────────────┤
│ [Shop by Type] [Occasion]   │  ← Tabs (shadcn ToggleGroup)
├─────────────────────────────┤
│ 🔍 Search categories…       │  ← Filter-as-you-type
├─────────────────────────────┤
│ 🎈 Balloons              ▾  │
│   Latex                  ▾  │
│     5"  11"  17"  …         │
│   Mylar                     │
│   …                         │
└─────────────────────────────┘
```

- Default tab = whichever mode contains the active route (auto-detected from `activePath`).
- Search input filters the rendered tree: top-levels and branches with at least one matching name stay visible, others hide. When search is active, all branches expand so matches are visible.
- Existing 3-level accordion behavior preserved.
- Active branch still auto-opens.

---

### 3. `src/components/nav/MegaMenu.tsx` — Curated + "View all"

- Render only `pinnedChildren(category)` in the columns (max 10).
- Footer of each panel: `View all {category.name} ({totalChildren}) →` link to `/shop/{slug}`.
- Drop the 3rd-level leaf list inside the mega menu — those depths live in the sidebar only. Mega menu stops at level 2.
- Promo tile (right column) unchanged.
- Hover-intent timing unchanged.

---

### 4. `src/components/shop/filters/FilterSidebar.tsx` — Audience filter

Add a contextual Audience block, shown **only when** `isCostumesPath(activePath)`:

```text
AUDIENCE
┌────────┬─────────┬──────┬───────────┐
│ Men's  │ Women's │ Kids │ Plus Size │  ← chip buttons
└────────┴─────────┴──────┴───────────┘
```

- Multi-select chips. Stored in `FiltersState.audience: string[]`.
- New URL param `audience=mens,womens`.
- `FilterDrawer.tsx` mirrors the same block (mobile).
- `ActiveFilterChips.tsx` shows removable chips for each selected audience.

When live Woo data arrives, the `useProducts` hook will filter products whose tags / attributes contain the selected audience slug. For now the filter UI works against the placeholder set (it's a no-op until products carry audience metadata, which I'll wire when we connect Woo).

---

### 5. `src/pages/Shop.tsx` — wire it together

- Pass `activePath` to `FilterSidebar` and `FilterDrawer` so they know whether to render the Audience block.
- Extend `FiltersState` with `audience?: string[]`; sync to URL.
- No layout/visual changes.

---

### Out of scope (per your answer to "Re-mapping")

- Won't restructure / rename / merge any actual category slugs. We wait until Woo is connected and real product counts are visible.
- Won't add product-side audience tagging yet; that happens at Woo integration time.

---

### Files touched

- `src/config/catalog.ts` (already done)
- `src/components/shop/CategorySidebar.tsx`
- `src/components/nav/MegaMenu.tsx`
- `src/components/shop/filters/FilterSidebar.tsx`
- `src/components/shop/filters/FilterDrawer.tsx`
- `src/components/shop/filters/ActiveFilterChips.tsx`
- `src/pages/Shop.tsx`
