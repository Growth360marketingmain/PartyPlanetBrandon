# Redesign: Main Nav + Dropdown Menu

A complete look-and-feel overhaul of the desktop shop nav and its mega menu. Style: **soft modern card** (Apple/Stripe feel), monochrome palette, tile-grid dropdown, no featured panel, no product preview clutter.

## Front face (nav bar)

- Strip the current green/blue/gold accents. Switch to pure mono: `#0a0a0a` ink, `#3a3a3a` mid, `#e5e5e5` rule, `#ffffff` surface.
- Hub triggers become quiet rounded chips with a subtle 1px hairline border on hover and a soft shadow only when active. No colored icons — small mono line icons (15px) using `currentColor` so they inherit ink color.
- Active hub: solid `#0a0a0a` chip with white text + white icon. Inactive: transparent chip with `#3a3a3a` text. Hover: light gray `#f5f5f5` fill.
- Remove the gradient underline dot. Replace with a single thin 2px black bar under active hub.
- Studio links (Balloon Book / Balloon Menu) keep their dual-button shape but reskin: one solid black, one outlined black — no gradients.

## Dropdown panel

- Single floating card, generous padding, large radius (`28px`), soft shadow, white background, hairline border `#ececec`. No backdrop blur, no gradient bg.
- **Remove the left section rail entirely.** Remove the search input. Remove the "Top picks" product preview.
- New layout = simple **3–4 column tile grid** of all sub-categories for the hub. Tiles are flat rectangles with:
  - 9x9 icon square, light gray fill `#f5f5f5`, mono icon inside
  - Category name in bold ink
  - Product count as a small mid-gray number to the right
  - Hover: tile lifts 1px, border darkens to `#0a0a0a`, icon square inverts to black with white icon
- Header bar inside the panel: hub name in large display weight (left), small "Shop all →" text link (right), close X. No item-count badge, no gradient bar.
- If a hub has nested sub-sections (e.g. Themes & Occasions), render them as **section headings stacked vertically**, each with its own tile sub-grid underneath — instead of the click-to-switch rail. Simpler, everything visible at once.

## Motion

- Panel: 180ms ease-out fade + 4px translateY on open.
- Tiles: 150ms ease-out for hover lift/invert.
- No bouncy springs. No staggered entry.

## Technical notes

- Edit only `src/components/nav/GroupedShopNavBar.tsx`.
- Delete: `SectionRail`, `MenuProductPreview`, the Supabase preview query, `previewCache`, the search input state, the `costumeMask` / `partyPopper` image icons (use Lucide mono icons consistently for every hub via `iconForHub`).
- Keep: `useLiveWooCategories`, `HIDDEN_SLUGS` filter, `decodeEntities`, viewport-aware positioning logic.
- Keep using existing CSS tokens; add no new tokens. All colors inline as hex since they're explicitly mono.
- Verify with `tsgo --noEmit` after edit.

## Out of scope

- Mobile nav (separate component).
- Header logo, search bar, cart icon.
- Category icon library itself — reuse `iconForHub` / `subcategoryIcon`.
