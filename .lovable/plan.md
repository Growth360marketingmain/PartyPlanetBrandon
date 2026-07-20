# Rebuild all balloon-bouquet builders to match the printed menu

## Current state (verified)

- `SteppedBouquetBuilder.tsx` already drives a rule-based, category-sourced, live‑Woo builder: topper → stars → latex (with color/qty grouping, 3-color cap, exact-count) → treatment → weight → bag → fulfillment → review. Latex picks are grouped with +/- quantity controls and the "colors ≤ N + total = exact count" rule is already enforced.
- Rules for `#1 Standard`, `#2 Deluxe Occasion`, and every latex-only bouquet (`#15–#25`) are already hardcoded as `LOCKED_RULES` in `src/lib/bouquet-rules.ts`, so they can't drift.
- Bouquets **without** a locked rule fall back to the DB and today have `NULL` rules → the PDP falls back to the wrong (slot) builder or blocks add-to-cart.

Bouquets that are broken or generic today (verified against `bouquet_rules`):
- `#3 Special Occasion Bouquet` (woo 44056) — needs 2 sequential supershapes + 8 latex
- `#5 Milestone Bouquet` (woo 44068) — needs 2 sequential 34" numbers + 2 standard 18" mylars + 8 latex
- `#6 Golden Age Bouquet` (woo 44072) — needs 2 sequential 34" numbers + 4 decorative mylars + 4 Happy Birthday mylars (**no latex step**)
- `#7 Deluxe Mini Tower` (44047), `#8 Deluxe Birthday Package` (44040), `#9 Supreme Birthday Package` (44032), `#10 Celebrate Love Bouquet` (44074), `#11 Deluxe Balloon Centerpiece` (44083), `#12 Standard Centerpiece` (44034) — no rules at all
- `#4 Picture Balloon Bouquet` (44036), `#14 Gender Reveal Balloon` (44038) — fixed designs; should be call-to-order, not a builder
- `#25 Big Day Mylar Bundle` (44081) — currently configured as latex bundle; menu says **25 mylars**, not latex → wrong builder

## What we're going to change

### Data / config (source of truth = `src/lib/bouquet-rules.ts`)

Add hardcoded `LOCKED_RULES` entries for every remaining menu package. All balloon pools come from **category slugs** (`topper_category_slugs`, `star_category_slugs`, `latex_category_slugs`, `weight_category_slugs`) so live Woo edits flow through automatically — no ID pinning.

Per package:

| # | Product (woo) | Toppers | Stars/Extra mylars | Latex | Weights | Notes |
|---|---|---|---|---|---|---|
| 3 | Special Occasion (44056) | 2 sequential supershape | — | 8 | 1 | topper pool = `super-shape`, sequential w/ labels `["Super shape #1","Super shape #2"]` |
| 5 | Milestone (44068) | 2 sequential 34" numbers | 2 star mylars (`stars` step) | 8 | 1 | topper pool = `number-balloons` (34"), star pool = `star-mylars` / `18-inch-solid-mylar` (star shape) |
| 6 | Golden Age (44072) | 2 sequential 34" numbers | **new** 2-step accent mylars: 4 decorative + 4 Happy Birthday | **0** | 1 | needs a new **`extra_mylar_steps`** rule field (see below) |
| 7 | Deluxe Mini Tower (44047) | 1 supershape | — | 6 | 1 | mirrors #2 with slight variant |
| 8 | Deluxe Birthday Package (44040) | 1 supershape | — | 6 | 1 | topper pool restricted to birthday supershapes |
| 9 | Supreme Birthday (44032) | 2 sequential supershape | — | 8 | 1 | mirrors #3 with birthday topper filter |
| 10 | Celebrate Love (44074) | 1 supershape (love/anniversary pool) | — | 6 | 1 | topper filter by category `love-anniversary` |
| 11 | Deluxe Balloon Centerpiece (44083) | 1 supershape | — | 8 | 1 | |
| 12 | Standard Centerpiece (44034) | 1 printed 18" mylar | — | 5 | 1 | topper pool = `standard-bouquet-toppers` / `18-inch-printed` |
| 25 | Big Day Mylar (44081) | — | **25 mixed 18" solid mylars** (mylar-count step) | 0 | 2 | REBUILT: uses a new `mylar_count` step (heart/star/round) |

Call-to-order (no builder — remove from `isCustomizableBouquet`, add to `src/config/callToOrderProducts.ts`):
- `#4 Picture Balloon Bouquet` (44036)
- `#14 Gender Reveal Balloon` (44038)

### New rule fields (one migration on `bouquet_rules`)

To handle #6 (two independent extra-mylar sub-pools) and #25 (grouped-quantity mylar step), extend the rule schema:

```
extra_mylar_steps  jsonb   -- ordered list of { key, label, count, category_slugs[], balloon_types[] }
mylar_count        integer -- when > 0, render a grouped-qty mylar step (like latex but no color cap)
mylar_category_slugs text[]-- pool for mylar_count step
```

Both default to empty / 0 so existing rules are unaffected.

### Builder (`SteppedBouquetBuilder.tsx`)

The step engine already composes steps dynamically from the rule. Add three focused capabilities:

1. **Sequential topper labels** — already supported (`topper_pick_mode="sequential"` + `topper_pool_labels`). Use it for #3, #5, #6, #9. Enforce "each pick is a distinct product" only where called for; #5 and #6 must allow choosing the same digit twice when Woo has one SKU per number.
2. **`extra_mylar_steps` renderer** — a generic single-pick-per-step (or grouped-qty when `count > 1`) loop that reads the array from the rule. Powers #5 (2 stars) and #6 (4 decorative + 4 Happy Birthday). Uses the same category-sourced product picker as topper.
3. **`mylar_count` step** — grouped-qty picker that mirrors the current latex step (grouped cards with +/- controls, "N selected · M remaining", exact-count gate) **without** the 3-color-family cap. Powers #25.

Also:
- Always filter product pools with: `main_image_url IS NOT NULL`, exclude `assorted-latex`, exclude `printed-latex` and `message-latex` unless the pool explicitly opts in via `allowed_balloon_types`. That filter lives in `fetchProductsFromCategories` so every step benefits.
- Review step already renders every pick + qty + fulfillment + treatment + total. Extend it to also show the ordered digit sequence for #5/#6 so "18" vs "81" is unambiguous.
- Add-to-cart meta already writes `customizations[]` with label + value + priceDelta + `woo_id`, `sku`, `image`, `name`. Confirmed compatible with the Woo order handler (`process-woo-finalization`) which forwards it as `meta_data`.

### PDP (`src/pages/Product.tsx`)

No visual changes. Only:
- Extend `isCustomizableBouquet` short-circuit to route #4 and #14 to `isCallToOrder` (already existing branch), and delete their DB rules (if any).
- Remove the `VisualBouquetBuilder` fallback — every bouquet either has a locked rule or is call-to-order, so the slot fallback becomes dead code and gets deleted along with its imports/state.

### Admin (`src/pages/admin/Bouquets.tsx`)

Add a visible "Locked" badge next to each product in the list when its `woo_id` exists in `LOCKED_RULES`, and disable rule editing for those rows (with copy: "This bouquet's rule is locked in code and cannot drift"). Non-locked bouquets still edit via DB row.

## Verification

Playwright, headless, viewport 1280×1800, session already in `LOVABLE_BROWSER_*` if injected:

1. Visit each of `/product/1-standard-bouquet`, `/2-deluxe-occasion-bouquet`, `/3-special-occasion-bouquet`, `/5-milestone-bouquet`, `/6-golden-age-bouquet`, `/7-deluxe-mini-tower`, `/8-deluxe-birthday-package`, `/9-supreme-birthday-package`, `/10-celebrate-love-bouquet`, `/11-deluxe-balloon-centerpiece`, `/12-standard-centerpiece`, `/17-table-bouquet-c`, `/22-standard-half-dozen-latex-balloon-deal`, `/24-big-day-latex-bundle-2`, `/25-big-day-latex-bundle`.
2. For each, screenshot the empty builder + a completed builder, confirm the exact step list matches the menu, and confirm add-to-cart is disabled until every step is complete.
3. Assert `/product/4-picture-balloon-bouquet` and `/product/14-gender-reveal-balloon` show the standard PDP + "Call to order" (no builder).
4. Add-to-cart on a full #5 Milestone flow; open the cart drawer; screenshot; confirm the two number picks, 8 latex with per-color qty, weight, treatment, bag, and fulfillment are all present in `customizations`.
5. Run `tsgo` typecheck + full production build.

## Technical details

- Files touched:
  - `src/lib/bouquet-rules.ts` — add 10 new locked rules + factory helpers for "supershape bouquet" / "milestone" / "golden age" / "big-day mylar" / "standard centerpiece" / "birthday supershape". Extend `BouquetRule` type with `extra_mylar_steps`, `mylar_count`, `mylar_category_slugs`.
  - `src/components/shop/pdp/SteppedBouquetBuilder.tsx` — implement `extra_mylar_steps` renderer, `mylar_count` step, and pool image/assorted/printed filter.
  - `src/config/callToOrderProducts.ts` — add slugs for #4 and #14.
  - `src/pages/Product.tsx` — delete `VisualBouquetBuilder` fallback branch + its state (bouquetSlots, slotSelection, bouquetMissingSlots).
  - `src/pages/admin/Bouquets.tsx` — add "Locked" badge + read-only guard.
  - One migration to add three columns to `bouquet_rules` (nullable / defaulted).
- No changes to checkout, Woo webhook, or Stripe flow.
- All builder pools resolved by `category_slugs` — zero product-ID pinning in the new rules — so Woo inventory changes flow through automatically.
- Prices come from live Woo (`price` in `products` table), never hardcoded. The only rule-side prices are `bag_unit_price` and `treatment_per_balloon_price`, which are already configurable per rule.

## Confirmations I need before building

1. **#4 Picture Balloon Bouquet** and **#14 Gender Reveal** → move to **call-to-order** (no builder). Correct? If not, tell me the exact steps you want.
2. **#6 Golden Age** menu says "4 mylar + 4 Happy Birthday mylar" — do you want customers to pick each of the 4 decorative mylars from a category pool (e.g. `18-inch-decorative-mylar`), or grouped-qty like a mylar-count step? I'll default to **grouped-qty (like the latex step, no color cap)** unless you say otherwise.
3. Confirm Woo category slugs for these pools exist (I'll query the DB and, if any are missing, rename to the closest match): `super-shape`, `number-balloons`, `18-inch-solid-mylar`, `star-mylars`, `happy-birthday-mylars`, `love-anniversary-toppers`, `birthday-supershape`, `standard-bouquet-toppers`. Any I should use different slugs for?
