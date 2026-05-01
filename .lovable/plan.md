## Goal

The desktop mega menu now looks premium, but on mobile/tablet (≤1023px) the nav still falls back to the basic accordion `CategorySidebar` inside the hamburger sheet. Make mobile + tablet feel just as refined as desktop.

## Problems today

1. **No "Browse Now" pill on tablet** — `<ShopMenu />` is hidden under `lg:` (≥1024px). iPads show only the small hamburger.
2. **Drawer feels generic** — plain accordion list, no imagery, no category hero, all categories collapsed by default, dense type, weak hierarchy.
3. **Deeply nested accordions** (3 levels) become a cramped, hard-to-tap wall on a 390px screen.
4. **No visual continuity** with the new desktop mega-menu (no category images, no "Featured" promo, no premium typography).
5. Mobile search bar sits below the row — wastes vertical space and feels like an afterthought.

## Design direction

A full-screen, app-style **drill-in navigator** (think Apple/Nike mobile menus) instead of a long accordion. One screen = one level. Smooth slide transitions. Each top-level category gets the same hero image used in the desktop mega menu.

```text
LEVEL 0 (root)                LEVEL 1 (e.g. Balloons)         LEVEL 2 (e.g. Latex)
┌─────────────────────┐       ┌─────────────────────┐         ┌─────────────────────┐
│ ✕   Browse          │       │ ←  Balloons    ✕    │         │ ←  Latex       ✕    │
│ ─────────────────── │       │ ┌─────────────────┐ │         │                     │
│ [search categories] │       │ │  hero image     │ │         │ All Latex      →    │
│                     │       │ │  "Custom        │ │         │ ─────────────────── │
│ By Type | Occasion  │       │ │  bouquets"      │ │         │ 5"             →    │
│                     │       │ └─────────────────┘ │         │ 11"            →    │
│ 🎈 Balloons      →  │       │                     │         │ 17"            →    │
│ 🎂 Birthdays     →  │       │ Shop all Balloons → │         │ 24"            →    │
│ 🎭 Costumes      →  │       │ ─────────────────── │         │ 36"            →    │
│ 🍁 Seasonal      →  │       │ Latex          →    │         │ 260Q           →    │
│ 🎉 Party Sup.    →  │       │ Mylar          →    │         │                     │
│ 🥂 Themes        →  │       │ Shapes         →    │         │                     │
│ 🖨 Custom Print  →  │       │ Bouquets       →    │         │                     │
│ ─────────────────── │       │ Accessories    →    │         │                     │
│ Account · Wishlist  │       │                     │         │                     │
│ Stores · 813-…      │       │                     │         │                     │
└─────────────────────┘       └─────────────────────┘         └─────────────────────┘
```

Tablet (768–1023px): show the **"Browse Now" pill** in the header instead of the hamburger and open the same drawer (or a centered modal panel) — the pill matches the desktop look so the brand cue is consistent across breakpoints.

## Changes

### 1. Header — surface Browse on tablet
**File:** `src/components/Header.tsx`
- Show the hamburger only on `<md` (mobile). On `md`–`lg` (tablet), render a compact **"Browse Now" pill** that opens the new drawer. Keep the desktop `ShopMenu` mega menu at `lg+` unchanged.
- Move the search trigger into the same row on tablet (it already fits) and drop the standalone mobile search bar — search is one tap inside the drawer header instead.
- Slim utility row: keep on `lg+` only (already correct).

### 2. New drill-in mobile navigator
**New file:** `src/components/nav/MobileNav.tsx` (replaces use of `CategorySidebar` inside the mobile sheet)

Structure:
- Single `Sheet` from the left, full width on phones (`w-screen max-w-[440px]`), slightly inset on tablet (`max-w-md`).
- Internal state: `stack: Category[]` driven by tap-in / back. Animated slide between panels (CSS translate, no extra deps).
- **Header bar** of the drawer:
  - Root level: brand mark (small) + close (X). Below it: a sticky search input + the "By Type / By Occasion" pill toggle (reused styling from `CategorySidebar`).
  - Sub-levels: back chevron + category name + close.
- **Root level body:**
  - Top-level rows with emoji + name + hint (e.g. "Latex · Mylar · Bouquets") + chevron. Generous tap targets (`min-h-14`), divider lines, subtle hover.
  - Footer block: account, wishlist, store locator, phone, delivery, color chart (the existing utility links from desktop top-bar).
- **Sub-level body (Level 1):**
  - **Hero image card** (16:9 or 4:3) using the same `src/assets/mega-menu/{slug}.png` already generated for desktop. Overlay headline (Playfair italic) + "Shop all {category} →" CTA — mirrors the desktop promo card.
  - List of pinned children below as full-width rows. Children with grandchildren show a chevron and drill in; leaf children navigate directly and close the drawer.
- **Sub-level body (Level 2):**
  - "All {parent} →" link at top, then plain list of leaves. Tapping a leaf navigates and closes.
- Search behavior: typing at the root flattens the tree (reuses `flattenCategories` + matching logic from `CategorySidebar`) and renders a flat result list with the chain shown as a small breadcrumb under each name. Selecting a result navigates directly.

### 3. Tablet/desktop parity touches
- Reuse the same `MobileNav` for both mobile (hamburger) and tablet ("Browse Now" pill) — same component, only the trigger differs. This keeps it consistent and zero-duplication.
- Pill button styling: copy from desktop `ShopMenu` trigger so it visually matches (sage bg, grid icon, chevron).

### 4. Cleanup
- Remove the inline `CategorySidebar` usage from the mobile sheet in `Header.tsx`. `CategorySidebar` itself stays — it's still used by the Shop page's `FilterDrawer` and desktop sidebar.
- Delete the now-redundant standalone mobile search button in `Header.tsx` (search is reachable from header icon + drawer search field).

## Technical notes

- No new dependencies. Slide transitions = `translate-x-0 / -translate-x-full` with `transition-transform duration-300 ease-out`.
- Keep hover-intent / Escape behavior provided by Radix `Sheet`. Body scroll lock is already handled.
- Reuse existing assets: `src/assets/mega-menu/*.png` (already imported in `ShopMenu.tsx`). Re-export or import directly in `MobileNav.tsx`.
- Respect `env(safe-area-inset-bottom)` on the footer block (already a pattern in current Header).
- Accessibility: each panel gets a focused heading on enter, back button has `aria-label`, list rows are `<Link>` for proper routing.

## Files

- **Edit** `src/components/Header.tsx` — tablet "Browse Now" pill, swap mobile sheet content to `<MobileNav />`, drop the secondary mobile search bar.
- **Create** `src/components/nav/MobileNav.tsx` — drill-in navigator (root → category → subcategory) with hero images, search, mode toggle, footer utility links.
- **No change** to `src/config/catalog.ts`, `CategorySidebar.tsx` (still used elsewhere), or desktop `ShopMenu.tsx`.

## Out of scope

- Cart drawer changes.
- Search overlay redesign (the `InstantSearchOverlay` keeps working as-is; opened from header search icon).
- Per-category promo CTAs beyond what the desktop mega menu already defines.
