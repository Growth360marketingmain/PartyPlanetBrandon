## Goal
The dropdown currently caps at 21 child categories per hub (`MAX_CHILDREN = 21`, 3 columns) with a "View N more" link that just dumps users on the hub page. For hubs like Themes & Occasions or Birthdays, dozens of subcategories never appear in the menu, so people can't find sections without leaving the menu. Redesign the mega menu into a simpler, higher-quality, two-pane browser that surfaces **every** category.

## New Mega Menu Design

### Layout (desktop)
A single wide panel split into three regions:

```text
┌─────────────────────────────────────────────────────────────┐
│  Themes & Occasions                          [Shop all →]   │  header strip
├──────────────┬──────────────────────────────┬───────────────┤
│ SECTIONS     │  CATEGORIES IN "BIRTHDAYS"   │  FEATURED     │
│ (left rail)  │  (right grid, scrollable)    │  (image card) │
│              │                              │               │
│ • Birthdays  │  ┌────┐ ┌────┐ ┌────┐        │  ┌─────────┐  │
│ • Holidays   │  │ A  │ │ B  │ │ C  │        │  │  hero   │  │
│ • Seasons    │  └────┘ └────┘ └────┘        │  │  image  │  │
│ • Milestones │  ┌────┐ ┌────┐ ┌────┐        │  └─────────┘  │
│   …          │  │ D  │ │ E  │ │ F  │        │  Shop now →   │
│              │  ...all children, no cap...  │               │
└──────────────┴──────────────────────────────┴───────────────┘
```

- **Left rail (≈200px):** the hub's top-level sub-sections. Hovering/focusing a row swaps the middle pane. First row is auto-selected on open. For hubs with no grandchildren, the rail collapses and the middle pane shows the hub's direct children.
- **Middle pane:** every category in the selected section as compact tiles (icon + name + product count). Grid is 3 cols, scrolls internally (`max-h-[60vh]`) when long. No more `MAX_CHILDREN` cap — all categories visible.
- **Right featured card (≈260px):** existing hub artwork + "Shop all <hub>" CTA. Hidden under ~1100px to give the grid room.
- Header strip has hub name, total product count, "Shop all" link, and an "X" close button.

### Interaction
- Hover-intent open/close stays the same (60ms open, 140ms close).
- Left-rail row activates on hover **and** keyboard arrow keys (Up/Down rail, Right jumps into grid, Left returns to rail, Esc closes). Full ARIA roles: `menu` / `menuitem`.
- Click on any tile or rail row navigates to that category and closes the menu.
- Search-as-you-type input pinned at top of middle pane filters tiles within the current hub (instant client-side filter on the already-loaded category tree).

### Visual polish
- Cleaner header: 1 line, smaller chevron, no decorative duplicates.
- Tile = rounded card, hover lifts with sage ring, count rendered as muted pill.
- Subtle divider between rail and grid; no heavy borders.
- Reduced shadow weight, increased corner radius (24px), denser typography.
- Empty section state ("Browse all in this category") preserved.

### Mobile / narrow viewports
The existing `MobileNav` drawer handles mobile. Update the desktop panel breakpoint so on ≤900px width it falls back to a single scrollable column (no left rail, no featured image).

## Files to change
- `src/components/nav/GroupedShopNavBar.tsx`
  - Remove `MAX_CHILDREN` cap and "View N more" link.
  - Replace `HubPanel` body with new 3-region layout: `<SectionRail>`, `<CategoryGrid>` (with internal search + scroll), `<FeaturedCard>` (existing).
  - Add keyboard navigation handler and `activeSectionSlug` state local to `HubPanel`.
  - Add tile component `<CategoryTile>` (icon via `subcategoryIcon`, name, count).
- No data layer changes — already have full tree from `useLiveWooCategories`.
- No router/route changes.

## Out of scope
- Mobile nav redesign (separate component, not the user's complaint).
- Category coverage / hidden-slug rules — keep current `HIDDEN_SLUGS` filter.
- Backend, Woo sync, product data.

## Verification
1. Open each hub in preview, confirm all children render (compare count to sidebar tree).
2. Keyboard test: Tab to hub trigger, Enter, Arrow keys through rail and grid, Esc closes.
3. Resize to 900px and 1280px to confirm responsive collapse.
4. Playwright screenshot of Themes & Occasions mega menu showing >21 categories.