# Balloon Bouquet Product Page

A dedicated product detail page for a single Balloon Bouquet, with an interactive customizer on the right side. Includes routing so it's reachable from the rest of the site.

## Page Layout

Two-column layout on desktop, stacked on mobile/tablet (matches the responsive style used in the rest of the site).

```text
+----------------------------------------------------+
| Header (existing)                                  |
+----------------------------------------------------+
| Breadcrumb: Home / Balloons / Balloon Bouquet      |
+--------------------------+-------------------------+
|                          | Title: Custom Balloon   |
|                          | Bouquet                 |
|     Product Image        | Price: $34.99           |
|     (with thumbnails)    | Short description       |
|                          |                         |
|                          | --- Customizer ---      |
|                          | 1. Balloon Topper       |
|                          | 2. Latex Colors (max 5) |
|                          | 3. Balloon Weight       |
|                          | 4. Transport Bag (incl) |
|                          |                         |
|                          | Live total              |
|                          | [ Add to Cart ]         |
+--------------------------+-------------------------+
```

## Customizer Behavior

1. **Balloon Topper** — single-select tile picker (e.g. Foil Number, Foil Star, Mylar Character, Custom Message). Required.
2. **Latex Balloon Colors** — pick from 3 color swatches. User assigns colors across the 5 latex balloon slots:
   - Show 5 numbered balloon slots (1–5).
   - Tap a slot, then tap a color swatch to assign. Or use a per-slot dropdown of the 3 colors.
   - Counter shows "5 / 5 latex balloons". Cannot exceed 5 (hard cap, slots are fixed).
   - A live mini preview shows 5 colored circles reflecting choices.
3. **Balloon Weight** — single-select tile picker (e.g. Standard Foil Weight, Heart Weight, Star Weight). Required.
4. **Transport Bag** — shown as **included automatically**, displayed as a locked/checked row with a "Included" badge. No way to remove it. Small info note: "All bouquets ship in a clear transport bag for safe delivery."

Validation: "Add to Cart" disabled until topper, all 5 latex colors, and weight are chosen. Toast confirmation on click (no real cart yet).

## Pricing

- Base price: $34.99
- Topper modifier: e.g. +$0–$8 depending on choice
- Weight modifier: $0 (or +$2 for premium)
- Bag: included, $0
- Live subtotal updates as choices change.

## Routing & Navigation

- New route: `/product/balloon-bouquet` added in `src/App.tsx` above the catch-all.
- Make the existing Hero "Balloon Bouquets" Shop Now button + the "Balloons" popular category link to this page (so it's discoverable).
- Back link / breadcrumb returns to `/`.

## Files to Create / Modify

**New:**
- `src/pages/ProductBalloonBouquet.tsx` — page shell (Header + product layout + footer spacing).
- `src/components/product/ProductGallery.tsx` — main image + thumbnail strip (uses existing balloon asset; placeholder thumbs for now).
- `src/components/product/BouquetCustomizer.tsx` — the full customizer with state for topper, 5-slot color array, weight, bag.
- `src/components/product/OptionTile.tsx` — reusable selectable tile (used by topper + weight).
- `src/components/product/ColorSlot.tsx` — single latex slot with color picker popover.

**Modified:**
- `src/App.tsx` — register `/product/balloon-bouquet` route.
- `src/components/Hero.tsx` — link Balloon Bouquets banner CTA to the new page.
- `src/components/PopularCategories.tsx` — point "Balloons" to the new page.

## Technical Notes

- All state is local React `useState` in `BouquetCustomizer` — no backend needed for this example.
- Use existing shadcn primitives: `Button`, `Card`, `Badge`, `RadioGroup`, `Popover`, `Separator`, `Toast`.
- 3 latex colors defined as a typed const `LATEX_COLORS = [{ id, name, hex }, …]` — easy to extend later.
- Color slots stored as `(string | null)[]` of length 5; "Fill all with…" helper button for convenience.
- Fully responsive: image full-width on mobile above the customizer; sticky summary bar with price + Add to Cart on mobile bottom (safe-area aware).
- Tap targets ≥44px, no horizontal scroll, follows the same premium look (rounded-[12px] cards, soft shadow ring) used in `PopularCategories`.
- No new dependencies.
