# Swap home page "Recommended Products" to soccer / World Cup

The Recommended Products grid on the home page currently pulls 8 featured products from the whole catalog. For the World Cup, switch the source to the **Soccer** category while keeping everything else — heading, layout, "Hand-picked for you" eyebrow, card design — exactly the same.

## What changes

- `src/components/RecommendedProducts.tsx` — change the data query from `useDbProducts({ sort: "featured", perPage: 8 })` to `useDbProducts({ category: "soccer", includeChildren: true, sort: "featured", perPage: 8 })`.
- Heading stays **"Recommended Products"**.
- Nothing else moves: same section, same grid, same card styling, same Add-to-cart / Choose-options / Call-to-order behavior.

## Why soccer only (not football)

The catalog has two related categories:

- `soccer` — 16 products, all real soccer / World Cup themed (soccer balls, 3D soccer tableware, soccer piñata, "Goal Getter" balloon bouquet, etc.)
- `football` — 45 products, but these are **American football** (NFL Saints bouquet, Patriots jersey balloon, "Touchdown" headband, etc.) — wrong sport for the World Cup.

Pulling from `soccer` keeps the tie-in honest. 16 products comfortably feeds the 8-tile grid with featured sort.

## Verify

- Reload `/`, scroll to Recommended Products, confirm 8 soccer-themed products render with real images and prices, and the heading still reads "Recommended Products".
- After the tournament, this is a one-line revert back to `{ sort: "featured", perPage: 8 }`.

## Technical details

One-line edit in `src/components/RecommendedProducts.tsx`. No new files, no schema or query changes. The `useDbProducts` hook already supports `category` + `includeChildren`.
