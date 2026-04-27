## Goal

Make the live builder visually match the reference image (oversized topper on top, tight cluster of 5 latex balloons below, strings to a weight) and let the customer **explicitly assign quantities per color** (must sum to exactly 5), with no auto-balancing.

## What changes

### 1. Latex selection — quantities, not auto-mix

Replace the "up to 3 colors → auto distribute" logic with a two-step modal flow.

State shape change in `ProductBalloonBouquet.tsx`:
```ts
type LatexSelection = { color: LatexColor; qty: number };
const [latexSelections, setLatexSelections] = useState<LatexSelection[]>([]);
```
(`selectedColors: LatexColor[]` is removed everywhere.)

`BouquetCustomizer.tsx` — new "Select Latex Balloons" modal:
- **Step 1 — Pick colors**: swatch grid, up to 3 colors. Selecting a color seeds it with `qty: 1`. Deselecting removes it.
- **Step 2 — Assign quantities**: for each picked color, render a row with the swatch, color name, and a `− qty +` stepper. Min 0, max 5.
- **Live counter**: `{total} / 5 balloons selected`.
  - `total < 5` → muted helper "Add {5-total} more".
  - `total > 5` → destructive text "Remove {total-5}".
  - `total === 5` → green check "Ready".
- **Confirm** button disabled unless `total === 5`. Clicking commits selections and closes the modal.
- Live preview updates as the user steps quantities (no need to confirm to see the change).

Trigger card preview now shows: swatches with small "× qty" badges, e.g. `Gold ×3, Black ×2`.

### 2. Live preview — match the reference layout

Rewrite `LiveBouquetPreview.tsx` so it visually matches the uploaded image: one **dominant topper** centered up top, **5 latex balloons in a tight cluster** beneath it, **strings** converging to a **weight** at the bottom.

Layered, back-to-front:
1. **Strings** — inline SVG, thin curved bezier from each balloon's knot to a single point above the weight.
2. **Weight** — image, small, bottom-center, with a soft cast shadow underneath.
3. **5 latex balloons** — fixed slot order (no shuffling):
   ```text
              [ TOPPER ]   ← large
            (back-L) (back-R)
            (mid-L) (mid-R)
                (front-C)
                  |||||
                [weight]
   ```
   Slot positions (percent of container):
   - slot1 back-left: ~38%, 40%
   - slot2 back-right: ~62%, 40%
   - slot3 mid-left: ~32%, 52%
   - slot4 mid-right: ~68%, 52%
   - slot5 front-center: ~50%, 58%
   Each balloon is rendered as a div with the **shiny radial-gradient + gloss highlight + inner shadow** described in the spec (no flat fills). Slight `rotate(-3deg)` / `rotate(2deg)` per slot for realism. Colors map by simple `flatMap` over `latexSelections` (e.g. `[gold,gold,gold,black,black]` for Gold:3, Black:2) — strictly in order, no randomization.
4. **Topper** — large `<img>`, centered, occupies ~45% width and ~32% height (roughly 2× current size). Wrapped in a `key={topper.id}` div with `animate-fade-in` for smooth swap. Slight drop shadow.

Color tokens: each `LatexColor` gains a `gradient` string (the `radial-gradient(...)` from the spec). Existing `fill`/`highlight` stay for swatch dots.

### 3. Summary panel

Updated to list each picked color with its qty:
```
Topper: Happy Birthday
Latex: Gold ×3, Black ×2
Weight: Standard
✔ Transport bag included
```

### 4. Validation / Add to cart

`isValid = !!topper && !!weight && totalLatexQty === 5`. Helper text under the sticky bar reflects the missing piece.

## Files

- **Edit** `src/pages/ProductBalloonBouquet.tsx` — swap `selectedColors` state for `latexSelections`.
- **Rewrite** `src/components/product/LiveBouquetPreview.tsx` — new layout, larger topper, tight 5-slot cluster, shiny CSS-gradient balloons, takes `latexSelections` and renders strictly in order.
- **Rewrite latex modal in** `src/components/product/BouquetCustomizer.tsx` — two-step (pick colors → assign quantities), enforce sum=5, add per-color steppers, update trigger preview & summary row formatting. Add `gradient` field to each `LATEX_OPTIONS` entry.

No new assets needed (existing topper/weight PNGs are reused; latex balloons remain CSS/SVG).

## Tech notes

- Balloon visual: a `div` with `border-radius: 50% / 55%`, `background: <color.gradient>`, `box-shadow: inset -10px -12px 20px rgba(0,0,0,0.3), inset 8px 10px 15px rgba(255,255,255,0.4)`, plus a `::before`/inner `<span>` for the white gloss (`top:15% left:20% w:25% h:35%`, blurred). Use `transition: background .35s ease`.
- Strings: single inline `<svg>` overlay sized to the container; bezier from each slot's knot point to `(50%, weight-top)`.
- Topper sizing: container `w-[45%] h-[32%]` absolute, top-aligned, z-index above latex.
- Quantity stepper enforces `0 ≤ qty ≤ 5`. If a row hits 0, show a small "Remove" button that drops it from `latexSelections`.
- Done button in modal commits a local working copy to parent state on click; live preview during editing uses the working copy directly so updates are instant.
