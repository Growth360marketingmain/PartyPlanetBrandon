Build a complete, per-category filter system across the storefront. Categories define where products live; attributes (filters) let shoppers narrow inside a category.

## What's already there
- Products have ~25 normalized facet columns (`color_family`, `size_norm`, `size_group`, `material`, `theme`, `character_name`, `license`, `occasion`, `holiday`, `season`, `decade`, `age_group`, `audience_gender`, `pack_count`, `shape`, `finish`, `balloon_type`, `inflation_type`, `placement`, `indoor_outdoor`, `product_type_norm`, `tags_norm`, etc.)
- `category-facets` edge function reads `category_filter_config` from the DB to know which facets to expose per category/root.
- `src/config/categoryFilterRules.ts` is the front-end allowlist that hides anything off-spec.
- Today only a handful of leaves (latex, mylar, foil, bouquets) have DB rows; root rules in code use stale slugs (`birthday`, `seasonal-holiday`, `tableware`) that no longer match the live Woo hubs.

## What this delivers

Per-hub filter spec mapped to existing normalized columns. Filters with no backing column (graduation year, pattern, gender-theme, branch, sport, school, letter) fall back to `tags_norm` so they still narrow results. Each page caps at ~6–8 visible filters to keep the sidebar clean.

| Hub (live slug) | Filters shown |
|---|---|
| balloons | balloon_type, color_family, size_group, size_norm, shape, occasion, theme, character_name, inflation_type, price |
| birthdays | product_type_norm, age_group, theme, character_name, color_family, audience_gender, license, price |
| seasonal | holiday, product_type_norm, color_family, theme, material, occasion, price |
| themes-occasions | occasion, theme, product_type_norm, color_family, audience_gender, character_name, license, price |
| party-supplies | product_type_norm, color_family, occasion, theme, material, pack_count, finish, price |
| costumes | audience_gender, size_norm, theme, occasion, color_family, character_name, license, age_group, price |
| shop-by-color | color_family, product_type_norm, material, pack_count, finish, occasion, price |
| graduation | tags_norm (school), product_type_norm, color_family, theme, price |

Plus expanded leaf rules for the high-traffic subcategories: latex-balloons, mylar-balloons / foil-mylar-balloons, number-balloons, letter-balloons, balloon-accessories, milestone-birthday, character-birthday, kids-birthday, adult-birthday, plates/cups/napkins/table-covers, party-favors, gift-bags, costume-accessories, wigs/masks/hats/makeup/fx-makeup/costume-props, halloween, christmas, valentines-day, new-years, baby-shower, bachelorette, sports, military, decades, college-graduation, high-school-graduation. Each leaf inherits sensible filters per the user's spec.

## Changes

1. **`src/config/categoryFilterRules.ts`** — rewrite `ROOT_RULES` so keys match live Woo hub slugs (`birthdays`, `seasonal`, `themes-occasions`, `party-supplies`, `shop-by-color`, `graduation`, `costumes`, `balloons`) with the filter sets above. Expand `LEAF_RULES` with the new leaves. Keep `DEFAULT_RULES` minimal.

2. **`supabase/functions/category-facets/index.ts`** — extend `EDITORIAL_TO_ROOT` so the live hubs (`birthdays`, `themes-occasions`, `party-supplies`, `shop-by-color`, `graduation`) resolve to a root key, then redeploy.

3. **Migration: seed `category_filter_config`** — insert/upsert one row per (category_slug or applies_to_root, facet_key) for every hub and key leaf above, with `enabled=true`, sensible `display` (`swatches` for color, `range` for price, `chips` otherwise), `position` ordered by priority, and curated labels. Idempotent via `ON CONFLICT (coalesce(category_slug,''), coalesce(applies_to_root,''), facet_key) DO UPDATE`.

## Verification
- Visit `/shop/balloons`, `/shop/birthdays`, `/shop/seasonal`, `/shop/costumes`, `/shop/party-supplies`, `/shop/shop-by-color`, `/shop/themes-occasions`, `/shop/graduation` and confirm the sidebar shows the spec'd filters in priority order.
- Visit deep leaves (`/shop/balloons/latex-balloons`, `/shop/costumes/costume-accessories/wigs`, `/shop/seasonal/halloween`, `/shop/shop-by-color/plates`) and confirm leaf-specific facets appear.
- Apply one filter on each and confirm the product count narrows correctly.