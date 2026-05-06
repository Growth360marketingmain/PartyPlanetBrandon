## Goal
Replace the current PDP product-title typography (Fraunces-based `font-display`) with **Playfair Display** — a refined, high-contrast modern serif — so every product page reads as more polished and editorial. Limit the change to product titles; do not touch other display text on the site (hero headings, marketing pages, section headers).

## Approach

1. **Load Playfair Display** in `index.html` alongside the existing Inter/Fraunces link (weights 500/600/700, italic optional). Keep Fraunces for the rest of the site so other "font-display" usage isn't disrupted.
2. **Add a dedicated CSS variable + utility class** in `src/index.css`:
   - `--font-product-title: "Playfair Display", "Fraunces", ui-serif, Georgia, serif;`
   - `.font-product-title { font-family: var(--font-product-title); font-optical-sizing: auto; letter-spacing: -0.015em; }`
3. **Register the utility in `tailwind.config.ts`** under `fontFamily.productTitle` so it is reusable as `font-productTitle`.
4. **Swap the PDP H1** in `src/pages/Product.tsx` (line 526) from `font-display` to the new product-title class. Slight tracking + weight tune (font-medium → font-semibold, tracking-[-0.015em]) for serif legibility at large size.
5. **Apply the same class to product titles elsewhere** so it's consistent across all product touchpoints:
   - `src/components/shop/ProductCard.tsx` — the `<h3>` product name on listing cards.
   - Any other component rendering `product.name` as a heading on a product context (cart drawer line, cart page line, similar-products tile). Will scan via `rg "product.name|item.name" src/components` and apply where it's a visible product heading (not buttons / alt text).

## Out of scope
- Hero/marketing headlines, section headers, breadcrumbs, category page titles, footer — all keep Fraunces.
- Body / UI text — Inter unchanged.
- No dark-mode or color changes.

## Verification
After changes, visit a PDP, the shop grid, and the cart to confirm titles render in Playfair Display with consistent weight and spacing across breakpoints.