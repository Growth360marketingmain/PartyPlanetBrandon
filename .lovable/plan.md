# Rework "Shop" mega menu — Browse Now style

Match the reference: a bold green **"Browse Now"** style pill in the header that opens a wide dropdown split into three panels — vertical category rail on the left, multi-column subcategory grid in the middle, and a promotional image card on the right.

## Layout

```text
┌──────────────────────────────────────────────────────────────────────────┐
│  [▦ Browse Now ▾]   ← solid sage pill in header                          │
└──────────────────────────────────────────────────────────────────────────┘
   ▼  on hover/click
┌────────────────┬─────────────────────────────────────┬──────────────────┐
│ 🎈 Balloons   ›│  Latex          Mylar      Shapes   │  ┌────────────┐  │
│ 🎂 Birthdays  ›│  5"             Standard   Heart    │  │            │  │
│ 🎭 Costumes   ›│  11"            Super …    Round    │  │  Featured  │  │
│ 🍁 Seasonal   ›│  17"            Jumbo      Star     │  │   promo    │  │
│ 🎉 Party Sup. ›│  24"            Numbers             │  │  image     │  │
│ 🥂 Themes     ›│  36"            Letters             │  │            │  │
│ 🖨 Custom    › │  260Q                               │  │ Shop now → │  │
│                │                                     │  └────────────┘  │
└────────────────┴─────────────────────────────────────┴──────────────────┘
```

- **Left rail** lists every top-level category with its emoji and a chevron. The active row is highlighted (light sage background, sage left border) — hovering swaps the active row.
- **Middle pane** updates live based on the active row. Shows that category's pinned children as column headers, with their leaf items listed under each. Falls back to a single-column list of pinned children when the category has no grandchildren (e.g. Seasonal, Party Supplies).
- **Right pane** is a fixed promotional card (image + headline + "Shop now" link). Starts as a generic "Shop all products" card; can be made per-category later.
- Bottom of the panel keeps the existing "Shop all products →" footer link.

## Header button

Replace the subtle outlined "Shop ▾" with a **solid sage pill labeled "Browse Now"** with a small grid icon on the left and a chevron on the right. This is the one place we want a saturated brand color in the header — it acts as the primary navigation anchor, like in the reference.

```text
[▦  Browse Now  ▾]    bg-sage, text-sage-foreground, h-11, rounded-full
```

When the panel is open: keep the same bg, rotate the chevron.

## Files

- **Edit `src/components/nav/ShopMenu.tsx`** — full rewrite
  - Add `activeSlug` state (defaults to first top-level), driven by hover on the left rail
  - Render 3-pane grid: `grid-cols-[220px_1fr_280px]`, panel width ~`min(1180px, 94vw)`
  - Reuse `CATALOG`, `pinnedChildren`, `categoryHref` from `src/config/catalog.ts`
  - Middle pane: for the active category, take its pinned children; for each pinned child render a column with its `children` (leaves) underneath. If a pinned child has no leaves, it becomes a single link.
  - Right pane: static promo card (use a placeholder image from `public/` or a CSS gradient block with text — no new asset needed)
  - Keep hover-intent open/close timers and Escape-to-close behavior
- **Edit `src/components/Header.tsx`** — no structural change, just the visual swap happens inside `ShopMenu`. The `<ShopMenu />` slot in the main row stays where it is.

## Notes / out of scope

- Mobile drawer (hamburger) keeps using `CategorySidebar` — unchanged.
- The right-pane promo is hardcoded for now; we can wire per-category promos and connect to Woo content later.
- No catalog data changes — purely a presentation rework.
