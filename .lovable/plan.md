## Goal

Rebuild the Balloon Bouquet product page as a **live visual builder** with a layered preview (strings + weight + 5 latex balloons + topper) that updates in real time, modal-driven customization, and a clean Apple/Shopify-style summary.

## Live preview (the centerpiece)

New component `LiveBouquetPreview.tsx` (replaces `ProductGallery.tsx`).

- Square `relative` container, soft gradient background, subtle inner shadow.
- Absolutely positioned layers, back-to-front:
  1. **Strings** — inline SVG of 5 curved lines from each balloon down to the weight knot. Static.
  2. **Weight** — image at bottom-center (`weight-standard.png` etc.); swaps when weight changes.
  3. **5 latex balloons** — pure SVG `<ellipse>` with radial gradient for shading + tiny knot triangle. Fixed positions (back-left, back-right, front-left, front-center, front-right). Only `fill` updates; CSS `transition: fill 400ms` for smooth color change.
  4. **Topper** — `<img>` at top-center, `key={topper.id}` so React remounts → `animate-fade-in` plays on swap.
  5. **Highlight overlay** — a faint radial-gradient div for realism. Static.
- Color-mapping helper:
  - 1 color → `[c,c,c,c,c]`
  - 2 colors → `[c1,c2,c1,c2,c1]`
  - 3 colors → `[c1,c2,c3,c1,c2]`
  - 0 colors → neutral placeholder gray so layout is never empty.

Latex balloon layout (percent coords inside the square):
```
        [topper centered ~ top 8%]
   B1 (back-left 22%,28%)   B2 (back-right 78%,28%)
B3 (front-left 18%,48%)  B4 (center 50%,42%)  B5 (front-right 82%,48%)
        [strings converge → weight at bottom 88%]
```

## Customization flow — modal-driven

Replace inline OptionBlocks with **3 trigger buttons**, each opens a shadcn `Dialog`:

- **Select Topper** → grid of topper image cards. Click a card → set topper, close modal, fade-swap in preview.
- **Select Latex Colors** → grid of color swatches (12 colors). Helper text: "Choose up to 3 colors (5 balloons total)". Selected swatches highlighted with ring + checkmark; over-cap swatches dimmed/disabled. Live updates the preview as user toggles. Confirm button at bottom closes modal.
- **Select Balloon Weight** → list of 3 weight cards (Standard / Premium / Themed). Click → set, close.

Each trigger button shows the **currently selected value** beneath/inline (e.g. "Topper: Happy Birthday Star ✓"), or "Required" if not chosen.

**Section 4 — Transport bag**: locked card with check icon, dashed border, "✔ Transportation Bag Included — automatically added, cannot be removed."

## Right column structure

1. Eyebrow `BALLOON BUOQUETS` + H1 "Custom Balloon Bouquet"
2. Price (live total, big) + base price note
3. Short description
4. Three `Customize` trigger cards (topper / latex / weight) with current selection chips
5. Locked transport bag card
6. **Your Bouquet Includes** summary card — bullet list with live values
7. Quantity stepper + sticky `Add customized bouquet to cart` button (disabled until topper + ≥1 color + weight)

## Assets

Generate 6 small PNGs in `src/assets/balloon-builder/`:
- `weight-standard.png`, `weight-premium.png`, `weight-themed.png` — 3 balloon weights, top-down ribbon knot
- `topper-happy-birthday.png`, `topper-number.png`, `topper-heart.png`, `topper-graduation.png` — 4 foil toppers, transparent bg

(Strings are inline SVG so no asset needed; latex balloons are SVG ellipses so no asset needed and color is truly dynamic.)

The existing `src/assets/products/*.png` toppers/weights remain unused by this page (kept for now; can be deleted later if desired).

## Files

- **Edit** `src/pages/ProductBalloonBouquet.tsx` — owns `topper`, `selectedColors[]`, `weight`, `quantity` state; passes to preview + customizer.
- **Create** `src/components/product/LiveBouquetPreview.tsx` — layered SVG/image preview.
- **Rewrite** `src/components/product/BouquetCustomizer.tsx` — modal-driven triggers, summary card, sticky cart bar.
- **Delete** `src/components/product/ProductGallery.tsx` — superseded.
- **Create** assets in `src/assets/balloon-builder/` (3 weights + 4 toppers).

## Tech notes

- Use shadcn `Dialog` for all 3 modals; `max-w-lg`, scrollable body, focus-trap built in.
- Latex balloon SVG: each is a group with radial-gradient `<defs>` keyed by color id (so each color gets its own highlight gradient). Use CSS `transition: fill .35s ease` on the ellipse for smooth color morphing.
- Topper swap uses React `key={topper.id}` + Tailwind `animate-fade-in` (already in design tokens).
- Tailwind semantic tokens only (no raw colors in components except Tailwind palette classes for the color swatch fills, which is fine because they represent actual product colors).
- Keep desktop two-column (`lg:grid-cols-2`); preview becomes `lg:sticky lg:top-6` so it stays visible while scrolling options.
- Validation: cart button disabled with helper text until all required selections made.
