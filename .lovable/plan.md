# Fix: Animatronics row on the homepage only shows 2 products

## What's happening

The "Halloween Animatronics & Animated Props" row asks for the 40 best-selling items in the animatronics category, then keeps only the ones whose name contains "animated" or "animatronic". In that batch of 40, only 2 names match — so only 2 cards appear, even though the category has 21 matching products (259 in total).

## The fix

Make the name filter apply to the whole category instead of just the first 40 items:

- Load a much larger batch for this row (e.g. 250) before filtering by name, so all 21 animated/animatronic products are candidates and the best-selling 4 win.
- Keep showing 4 cards; nothing else about the row changes.

If the row should simply show the top 4 animatronics regardless of wording, an alternative is to drop the name filter entirely — say the word and I'll do that instead.

## Technical detail

`src/pages/Index.tsx`: for the animatronics `WooProductCategorySection`, raise `perPage` from 40 to 250 (name filtering in `WooProductCategorySection.tsx` runs client-side after fetch, so the pool must cover the category). No other component changes needed.
