# Custom Bouquet Builder — Rebuild to Spec

Aligns the builder with the four bouquet specs you sent. Replaces today's "one template + ribbon + card" flow with per-bouquet rules that define how many of each item, which item types are required, in what order, and what the review summary looks like. **All bouquets become pickup-or-local-delivery only — shipping is hidden entirely for bouquets.**

## Bouquets in scope

| # | Name | Toppers | Stars | Latex | Weight | Bag | Treatment |
|---|------|---------|-------|-------|--------|-----|-----------|
| 1 | Standard Bouquet | 1× standard 18" | — | 5 | 1 | included | optional |
| 2 | Super Shape / Number Bouquet | 1× super-shape OR number | — | 5 | 1 | included | optional |
| 3 | Double Super Shape Bouquet | 2× super-shape (picked one at a time) | — | 8 | 1 | — | — |
| 5 | Milestone Bouquet | 2× number (picked one at a time) | 2× star | 12 (≥3 color slots) | 1 | — | — |

## Builder behavior changes

1. **Step list is rule-driven**, not hard-coded. The builder reads the bouquet's rule row and renders only the steps that apply, in the order defined per bouquet. Steps available: Topper → (Second Topper) → (Stars) → Latex → (Treatment) → Weight → (Bag confirmation) → Fulfillment → Review.
2. **Sequential topper picks** for bouquets #3 and #5 — "Choose first topper" then "Choose second topper" as two separate steps, each opening its own picker with the eligible pool (super-shapes for #3, numbers for #5).
3. **New "Star" slot type** for #5 — picker pulls from a curated star-balloon pool with quantity controls (must total exactly 2; any color mix allowed).
4. **Latex step**
   - Counts vary per bouquet (5, 5, 8, 12).
   - "Must total exactly N" — Add-to-cart stays disabled until the count matches.
   - Show a live "X / N balloons" counter and per-color +/− steppers.
   - Color slot count: #1/#2 up to 5 styles, #3 unlimited (up to N), #5 ≥ 3 color slots available.
5. **Treatment step** only renders for #1 and #2 (rule flag).
6. **Bag step** only renders for #1 and #2; it's a confirmation card showing "Included — required" (no remove button).
7. **New Fulfillment step inside the builder** — Local pickup vs. Local delivery (ZIP gate reuses existing `FulfillmentPicker` logic). Selection writes to the cart's fulfillment store so checkout already knows.
8. **Review step** — final summary card listing: bouquet name, toppers, stars (if any), latex breakdown by color/qty, weight, bag (if included), treatment choice (if offered), fulfillment method. Edit links jump back to that step.
9. **Remove ribbon + greeting card steps** — not in the spec. Delete `bouquet-addons.ts` usage from the builder (file kept until Phase 2 in case you want it back later).
10. **Hide shipping for bouquets everywhere**: `FulfillmentPicker`, cart drawer copy, and `eligibleForLocalDelivery` flag — bouquet line items force pickup/delivery only and the picker hides the shipping option when the cart is bouquet-only.

## Data model

Add per-bouquet columns to `bouquet_rules` so each bouquet can declare its own shape without code changes:

- `star_count int default 0`
- `star_woo_ids int[] default '{}'`
- `topper_pick_mode text default 'single'` — `'single'` or `'sequential'` (drives the one-at-a-time UX for #3 and #5)
- `topper_pool_labels text[] default '{}'` — optional per-pick label override (e.g. `['First super shape', 'Second super shape']`)
- `bag_included bool default true` — when false, skip the bag step
- `fulfillment_modes text[] default '{pickup,delivery}'` — controls which fulfillment options render
- `require_local_only bool default true` — when true, blocks shipping at the cart/checkout layer

Seed the four bouquet rows (matching the spec table above) in the same migration so they work as soon as the migration runs.

## Files to touch

- `supabase/migrations/<new>.sql` — new columns + seed rows for bouquets 1/2/3/5
- `src/lib/bouquet-rules.ts` — extend `BouquetRule` type, rowToRule mapper, helpers
- `src/components/shop/pdp/SteppedBouquetBuilder.tsx` — large rewrite: rule-driven step list, sequential toppers, star step, in-builder fulfillment, review step; drop ribbon/card
- `src/components/shop/pdp/SlotPickerModal.tsx` — small additions for star pool + sequential-topper title overrides
- `src/pages/Product.tsx` — wire new completeness check, pass fulfillment selection from builder; bouquet products always set `eligibleForLocalDelivery: true`
- `src/components/cart/FulfillmentPicker.tsx` — hide shipping when every line item is a bouquet; surface "Pickup or local delivery only" copy
- `src/components/cart/CartDrawer.tsx` — adjust the "shipping & taxes" line for bouquet-only carts

## Out of scope (saved for later phases per your earlier plan)

- Per-bouquet admin editor upgrades (Phase 2 in the original plan)
- Pulling balloon pools live from Woo categories (Phase 3)
- Woo checkout / live shipping rate integration (Phase 4)

## Open question

- For **#1 Standard Bouquet** the spec says "1 standard 18-inch topper balloon". I'll pull toppers from the existing `standard-bouquet-toppers` curated pool — same source already configured. Confirm or point me at the right pool.

Approve and I'll execute the migration + code in one pass.
