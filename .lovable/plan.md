## Goal

Make size-tier classification + inflation pricing automatic for **every mylar/shape balloon**, now and for any future product. Latex is excluded entirely.

## Tier rules (single source of truth)

| Size in name | Tier slug | Inflation fee |
|---|---|---|
| 17"–19" | `standard` | $1.50 |
| 20"–35" | `super-shape` | $3.50 |
| 36"–42" | `jumbo` | $5.00 |
| 43"+ | `jumbo-plus` | $7.00 |
| Air Walker / AirLoonz (any size) | `airloonz-airwalker` | $5.00 |

Trigger: product is in `mylar` OR `shapes` (and **not** in `latex`). Number balloons keep their existing $3.50 flat rule.

## What changes

### 1. New shared rule module — `supabase/functions/_shared/mylarTierRules.ts`
- `parseInchesFromName(name)` — first whole‑inch token (handles `18"`, `18''`, `18 inch`, `34x29"` → uses largest dimension).
- `isAirwalkerName(name)` — matches `airwalker`, `air walker`, `airloonz`, `air loonz`, `air-filled walker`.
- `deriveMylarTierSlug({ name, categorySlugs })` → returns one of `standard | super-shape | jumbo | jumbo-plus | airloonz-airwalker | null`. Returns `null` when product is in `latex` or has no parseable size and no airwalker keyword.

This is the **same function** used by both edge functions and (mirrored) by the frontend fee calc, so the rule never drifts.

### 2. Auto-categorize on every sync
Hook the derivation into the two write paths that already populate `derived_category_slugs`:
- `supabase/functions/woo-sync/index.ts`
- `supabase/functions/woo-resync-product/index.ts`
- `supabase/functions/woo-webhook/index.ts`
- `supabase/functions/classification-apply/index.ts`

For each upserted product: if `mylar` or `shapes` is in `category_slugs` and `latex` is not, merge the derived tier slug into `derived_category_slugs`. (We use derived slugs — not Woo categories — so storefront filtering/PDP logic picks it up immediately without touching WooCommerce data.)

Storefront already reads `derived_category_slugs` in `category-facets` and `products-list`, so the 18" round shapes balloons will appear under Standard, the 32" Martini shape under Super Shape, etc., automatically.

### 3. One‑shot backfill
Edge function pass over all existing mylar/shape products to populate `derived_category_slugs` with the tier slug. Run once after deploy; reports counts per tier and any unparseable names.

### 4. Update inflation fee thresholds — `src/lib/woo/mylar.ts`
Current code uses `>=19 super`, `>=27 jumbo`, `>=40 jumbo_plus`. Update to match the new ranges:
- `>=43` → `jumbo_plus`
- `>=36` → `jumbo`
- `>=20` → `super`
- `>=17` → `standard`
- airwalker/airloonz keyword or category → `air_walker` ($5)

Category-first lookup (already in place) keeps working — once tier slugs are derived, every PDP gets the correct fee from category alone, with name parsing as fallback for edge cases.

### 5. Latex stays untouched
`deriveMylarTierSlug` returns `null` when `latex` is in `category_slugs`. `isMylarBalloon` already excludes latex. No inflation selector, no tier slug added.

## Edge cases handled
- Multi-dimension names (`32x29"`) → use the largest inch number.
- Number balloons stay on their dedicated `number` tier ($3.50 flat).
- A product wrongly in both `latex` and `mylar` → latex wins, no tier added (and surfaced in the backfill report so you can clean it up).
- Decimal sizes (`12.5"`) → rounded down to nearest inch before bucketing.

## Files touched

- `supabase/functions/_shared/mylarTierRules.ts` (new)
- `supabase/functions/woo-sync/index.ts`
- `supabase/functions/woo-resync-product/index.ts`
- `supabase/functions/woo-webhook/index.ts`
- `supabase/functions/classification-apply/index.ts`
- `src/lib/woo/mylar.ts` (threshold update only)
- New backfill edge function `supabase/functions/mylar-tier-backfill/index.ts` (admin-only, run once)

No DB schema migration needed — `derived_category_slugs` already exists.

## Question before I implement

Right now ~120 mylar/shape products have **no tier** at all (e.g. the 18" round/star/heart shapes balloons). My plan assigns them the right tier via `derived_category_slugs` so they show up under the correct subcategory **on the storefront**, but it does not write back to WooCommerce. Is that what you want, or do you also want me to push the category change back into Woo so it shows up in the WP admin too?