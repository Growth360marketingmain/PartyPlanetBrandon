## Goal

The custom bouquet builder should pull live products from real Woo categories so counts stay accurate, hide all per-item prices (bouquet is flat-priced), and let latex be a color-only choice with no quantity.

## Rule storage (per bouquet)

Replace the curated `*_woo_ids` arrays with category slug arrays. Each rule says *which Woo categories to source from* for each slot type.

New columns on `bouquet_rules`:
- `topper_category_slugs text[]`
- `star_category_slugs text[]`
- `weight_category_slugs text[]`
- `latex_color_families text[]` — the allowed color choices for latex (e.g. `red, pink, blue, ...`)

Drop usage of `topper_woo_ids / star_woo_ids / weight_woo_ids / latex_woo_ids` in the storefront (columns kept for backwards compat, ignored). `latex_count / max_latex_colors` become unused in the UI but stay on the table.

Seed the four bouquets:

| # | Topper categories | Star categories | Weight categories | Latex colors |
|---|---|---|---|---|
| 1 Standard | `balloon-shapes-bouquet` | — | `balloon-weights-bouquet` | full palette |
| 2 Deluxe | `super-shape-bouquet-toppers`, `balloon-numbers-toppers` | — | `balloon-weights-bouquet` | full palette |
| 3 Special Occasion | `super-shape-bouquet-toppers`, `balloon-numbers-toppers` | — | `balloon-weights-bouquet` | full palette |
| 5 Milestone | `balloon-numbers-toppers` | `star` (cat 1851) | `balloon-weights-bouquet` | full palette |

## Storefront builder changes (`SteppedBouquetBuilder.tsx`)

1. **Live category fetch** — `fetchProducts` now takes `categorySlugs[]` only and queries `products` filtered by `category_slugs` overlap + `status='publish'`. No curated-id branch.
2. **Hide prices everywhere** — remove price from slot cards, picker modal, treatment block, bag block, review summary. Keep only the treatment line item as an upcharge.
3. **Drop bag/treatment dollar amounts from cards** — show "Included" for bag; treatment shows "+$X.XX" (only upcharge).
4. **Latex step rebuild** — instead of a product picker with quantities and a target count, render a grid of color swatches from `latex_color_families`. Multi-select, no count, no totals. Selection stored as `latex: { colors: string[] }` (selection shape change).
5. **Selection shape** — change `latex: SlotItem[]` to `latex: { colors: string[] }`. Update `isSteppedSelectionComplete` (at least 1 color), `steppedExtras` (only treatment is an upcharge), `steppedSelectionToCartMeta` (emit `Latex colors: red, blue`), and the review summary.
6. **Treatment surcharge** — keep `rule.treatment_flat_price + rule.treatment_per_balloon_price * (some latex count)`. Since there's no latex count anymore, use a sensible derived count: fall back to `rule.latex_count` from the rule for the per-balloon multiplier.

## Files touched

- migration: add the 4 new columns
- data seed: populate the 4 bouquet rows with category slugs + latex color list
- `src/lib/bouquet-rules.ts` — type additions
- `src/components/shop/pdp/SteppedBouquetBuilder.tsx` — fetch, latex step, prices, selection shape, cart meta
- `src/components/shop/pdp/SlotPickerModal.tsx` — strip price chip from cards
- `src/pages/Product.tsx` — pass new selection shape (`emptySteppedSelection` change is enough)
- `src/pages/admin/Bouquets.tsx` — leave for a later pass (form still works, just shows empty curated arrays); not in scope here

## Out of scope

- Admin UI for picking category slugs / latex colors (next pass)
- WooCommerce REST live counts on the storefront (we already read from the synced `products` table, which mirrors Woo and stays in sync via the sync job)
- Bag, treatment, weight UX overhauls
