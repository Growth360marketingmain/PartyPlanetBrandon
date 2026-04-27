## Goal

Refactor the Balloon Bouquet product page to match the new reference design you provided: a numbered, step-by-step option layout with an inline color picker (up to 3 colors), a live preview gallery, and a quantity stepper — while keeping it on-brand with the existing site (shadcn/ui, Tailwind tokens, current header/breadcrumb).

## Design changes

**Page (`src/pages/ProductBalloonBouquet.tsx`)**
- Keep `Header` + breadcrumb. Update the inner header strip to show the "Balloon Bar / Custom Balloon Bouquets" eyebrow + title pattern from your reference.
- Keep two-column layout (gallery left / customizer right) on `lg+`, stacked on mobile.

**Gallery (`src/components/product/ProductGallery.tsx`)**
- Replace static gallery with a **live preview**: large hero image is the currently selected topper image; below it a row of 5 colored circles representing the latex balloons (cycles through the up-to-3 selected colors).
- Small caption: "Live bouquet preview — image changes when a shopper selects a topper."
- Lift state up: gallery becomes a controlled component receiving `topperImage` + `selectedColors[]` from the page.

**Customizer (`src/components/product/BouquetCustomizer.tsx`)**
- Replace the slot-grid + dialog flow with the **inline OptionBlock pattern** from your reference (numbered 1–4 steps):
  1. **Topper** — 2×2 (sm: 4-col) grid of image tiles. Click selects; selected tile gets dark fill + check.
  2. **Latex colors** — pick up to 3 from a chip grid of 12 colors (Red, Pink, Gold, Silver, White, Black, Blue, Purple, Green, Yellow, Rose Gold, Pastel Blue). Selected chips highlighted; unselected disabled at cap. Counter "X/3 colors selected". Bouquet still uses 5 latex balloons total, cycling through selected colors.
  3. **Balloon weight** — full-width radio cards (Standard / Premium Foil / Themed).
  4. **Transport bag** — locked info card "Automatically included… cannot be removed."
- **Quantity stepper** + sticky **Add to cart** bar at the bottom showing live total: `(base 17.99 + topper + weight) × qty`.
- Validation: button enabled only when topper, ≥1 color, and weight selected.

**SlotTile** (`src/components/product/SlotTile.tsx`) — no longer needed for this layout; safe to delete.

## Tech notes

- Build small internal helpers `OptionBlock` (numbered step wrapper) and `InfoCard` inside `BouquetCustomizer.tsx`, typed in TS.
- Use existing tokens (`bg-card`, `border-border`, `text-foreground`, `ring-primary`) instead of raw `stone-*` so it inherits the site theme.
- Reuse the existing topper/weight image assets in `src/assets/products/` (mapping: Birthday Star→`topper-happy-bday-gold.png`, Number→`topper-number-foil.png`, Heart→`topper-heart-red.png`, Graduation→`topper-character.png`). No new image generation needed; keeps load fast and avoids Unsplash hot-link.
- Color swatches rendered with a small `colorStyles` map (Tailwind classes), white gets a border so it's visible.
- Keep `toast` "Added to cart" feedback. Drop the `framer-motion` and `Card` imports from the reference — not currently used in this page; stay consistent with current dependencies (already installed, but unnecessary here).
- Gallery <-> Customizer state lifted to `ProductBalloonBouquet.tsx` so the preview reacts live.

## Files

- Edit `src/pages/ProductBalloonBouquet.tsx` — own state, pass to children.
- Rewrite `src/components/product/ProductGallery.tsx` — controlled live preview.
- Rewrite `src/components/product/BouquetCustomizer.tsx` — new inline step layout.
- Delete `src/components/product/SlotTile.tsx` — unused after refactor.
