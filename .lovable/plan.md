# Redesign Shop Category Header Section

Rebuild the top section of every `/shop/*` page (the band that holds breadcrumbs, title, product count, and subcategory navigation) into a sharper, editorial mono layout with a wrapped subcategory tile grid.

## Scope

Only the section in `src/pages/Shop.tsx` between lines 312–347 and the rail component it renders. No changes to filters, toolbar, product grid, or mobile bottom nav.

## Visual Direction

- Palette: ink `#0A0A0A`, paper `#FFFFFF`, stone `#F4F4F2`, mute `#9A9A9A`. No color accents in this section.
- Type: large display title (existing font-display) at 36/40px desktop, tight tracking. Eyebrow label above title in 11px uppercase letter-spaced mute.
- Borders: 1px hairline `#E8E8E6`, no shadows, no gradients.
- Background: paper white for the band; remove current `bg-card` tint.

## New Layout

```text
┌───────────────────────────────────────────────────────────┐
│ Home · Shop · Birthdays                                    │  breadcrumbs (smaller, mute)
│                                                            │
│ BIRTHDAYS — 898 PRODUCTS                                   │  eyebrow row
│ Birthdays                                                  │  H1 display
│ Milestones · Characters · Themes                           │  subtitle in mute
│                                                            │
│ ─────────────────────────────────────────────────────────  │  hairline
│                                                            │
│ [All] [Avengers] [Baby Shark] [Barbie] [Batman] [Bluey]    │  wrapped tile grid
│ [Building Blocks] [Cars] [Coco Melon] [Construction] …     │  all visible, no scroll
└───────────────────────────────────────────────────────────┘
```

### Header block
- Move product count into the eyebrow line (`BIRTHDAYS · 898 PRODUCTS`) so the right-side count column is removed.
- Title left-aligned, full width. Subtitle below the title (one short line).
- Drop the long marketing intro paragraph from this band — it pushes the chips down. Keep `pageMeta.description` rendering elsewhere (or omit for now).

### Subcategory tile grid (replaces `QuickLinksRail`)
- Build a new `SubcategoryTileGrid` component that renders all child categories as a wrapped flex/grid of tiles.
- Tile spec:
  - Auto-fit, min 140px, gap 8px, wraps to as many rows as needed (no horizontal scroll, no "see all").
  - Height 44px, horizontal padding 14px, radius 10px.
  - Default: `bg-stone (#F4F4F2)`, `text-ink`, 1px transparent border.
  - Hover: `bg-white`, `border-ink/15`.
  - Active: `bg-ink (#0A0A0A)`, `text-white`.
  - Single line, truncate with ellipsis, 13.5px medium weight.
- First tile is always "All {Category}" pointing to the parent path.
- Data source identical to current `QuickLinksRail` (children of current node from the category tree); reuse existing path/href helpers.
- For root `/shop` (`isRoot`): keep using `CategoryCardsRail` as today — no change.

### Removed
- Right-aligned product count column (now in eyebrow).
- `QuickLinksRail` usage in this band (component file can stay for other call sites if any; check usages and delete if unreferenced after swap).
- Card tint / soft shadows on this section.

## Files to change

- `src/pages/Shop.tsx` — restructure the header band (lines 312–347), inline the eyebrow + title + subtitle, swap `QuickLinksRail` for `SubcategoryTileGrid`.
- `src/components/shop/SubcategoryTileGrid.tsx` — new component, mono tile grid, reuses the same data hook/utilities as `QuickLinksRail`.
- `src/components/shop/QuickLinksRail.tsx` — check for other usages with ripgrep; delete if unused after the swap.

## Responsive

- Mobile (<640px): tiles min 120px, height 40px, 12.5px text. Still wraps, still no horizontal scroll.
- Keep `MobileDepartmentChips` and `Breadcrumbs` exactly as they are.

## Out of scope

- Filters sidebar, product toolbar, product card design, footer, header nav.
- Color tokens elsewhere in the app.
