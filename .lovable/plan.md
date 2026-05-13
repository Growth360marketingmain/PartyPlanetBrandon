
## Goal

Rebuild the Lovable storefront taxonomy (menu, category tree, landing pages, filters, redirects) from the cleaned WooCommerce **staging** data. Do not touch product rows — keep every Woo ID, SKU, slug, image, price, stock level, variation, and normalized metadata column exactly as Woo serves it. Only category-side data and config files change.

---

## What stays untouched

- `products` table (woo_id, sku, slug, name, price, stock, images, variations, color_family/size_norm/theme/etc.)
- `product_variations` table
- WooCommerce live store
- All product-level normalization already done

The category resync only refreshes each product's `category_ids[]` / `category_slugs[]` / `category_paths[]` / `primary_category_*` from staging — so a product moves to its new category(ies) without losing anything else.

---

## Step 1 — Confirm staging URL + readiness

`src/lib/woo/config.ts` already points at `https://env-partyplanetbrandon-lovable.kinsta.cloud`. Confirm this is the staging you've cleaned. Tell me when the staging tree is fully built, products reassigned, and tags applied per the spec. Anything missing in staging won't show in Lovable.

## Step 2 — Update Lovable config files (final taxonomy)

Three files get rewritten to match the spec exactly:

**A. `src/config/catalog.ts`** — the visible menu. Final hubs (in order):
1. Balloons
2. Balloon Bouquets
3. Birthday
4. Graduation
5. Seasonal & Holiday
6. Party Supplies
7. Costumes
8. **Themes & Occasions** (new top-level — currently rolls into Graduation; will be split out)

Removed: **Custom Printing** (gone from menu; redirected to `/` or a future service page).

Each hub gets the sub-tabs and 2nd/3rd-level children exactly as you listed (Birthday → Character Birthday → 40+ characters; Graduation → High School/College → schools; Party Supplies → Tableware → Plates/Cups/Napkins/etc.; Costumes → Costume Accessories → Wigs/Masks/etc.; Themes & Occasions → Decades/Sports/Military/etc.).

**B. `supabase/functions/_shared/editorialCategories.json`** — the alias map. Every staging slug + every legacy slug from your old→new mapping list is added under its new hub. This is what makes a Woo category resolve to the right storefront page even if Woo's slug differs from the storefront slug. Multi-category products are already supported (a product appears under any hub whose alias list includes one of its category slugs).

**C. `src/config/categoryFilterRules.ts`** — per-category filter facets. New rules:
- **Balloons / Latex Balloons** → color_family, size_norm, pack_count, price
- **Foil/Mylar Balloons** → color_family, size_norm (size_group), material, theme, character_name, price
- **Number/Letter Balloons** → color_family, size_norm, material, price
- **Balloon Shapes** → shape, color_family, size_norm, price
- **Birthday → Character Birthday** → character_name, age_group, color_family, price
- **Birthday → Milestone** → age_group (16/18/21/30/…/100), color_family, price
- **Graduation → High School / College / school children** → tags_norm (school), color_family, product_type_norm, price
- **Party Supplies → Tableware → Plates/Cups/Napkins/etc.** → color_family, theme, pack_count, price (this replaces "Shop by Color" as a facet, not a category)
- **Costumes** → audience_gender, age_group, size_norm, theme, price
- **Themes & Occasions → Decades** → decade, audience_gender, size_norm, price
- **Themes & Occasions → Sports / Military** → tags_norm, color_family, price

## Step 3 — Extend redirects (`src/config/categoryRedirects.ts`)

Two layers, both extended — never deleted from:

- **`TOP_LEVEL_SLUG_REDIRECTS`** — hub renames (e.g., `themes-occasions` no longer collapses into `graduation`; it becomes its own hub).
- **`CATEGORY_SLUG_REDIRECTS`** — every old slug from your mapping list (`latex`→`latex-balloons`, `mylar`→`foil-mylar-balloons`, `frozen`→`character-birthday/frozen`, `fsu`→`fsu-graduation`, `20s`→`1920s`, `weapons-prop`→`costume-props`, `shop-by-color`→`tableware`, color slugs dropped to filter, etc.).

Deep paths supported: `/shop/birthday/character-birthday/frozen` resolves whether the user types the old slug, Woo's slug, or the storefront slug.

## Step 4 — Category-only resync from staging

I'll add a `mode: "categories-only"` flag to `woo-sync` so it can be re-run any time without touching product price/stock/normalization. The pass:

1. `woo-categories` → full refresh of `woo_categories` table (slug, name, parent, ancestor_ids, image) from staging.
2. `recompute_category_counts()` → refresh per-category product counts.
3. Lightweight product pass → for each product in staging, update **only** these columns:
   - `category_ids[]`, `category_slugs[]`, `category_names[]`, `category_paths[]`
   - `primary_category_id`, `primary_category_slug`
   - `tags_norm[]` (so school/decade/character tags become filterable)
   
   Skipped: price, stock, images, name, slug, sku, variations, all `*_norm` facet columns, `full_payload`.

This means a product can sit in multiple categories (Frozen foil balloon → Balloons/Foil-Mylar **and** Birthday/Character/Frozen) just by being assigned to both in Woo.

## Step 5 — Menu + nav components

`MegaMenu.tsx`, `ShopMenu.tsx`, `MobileNav.tsx`, `MobileTabBar.tsx`, `CategoryCardsRail.tsx`, and `subcategoryIcon.ts` all read from `catalog.ts`. They auto-update once Step 2A lands. I'll add icons + tile backgrounds for the new `themes-occasions` hub and any new sub-tabs that don't have one yet.

## Step 6 — Verification

- Spot-check 10 products across hubs: confirm each appears under every category it belongs to.
- Confirm `/shop/<old-slug>/...` 301s to the new path for ~20 representative legacy slugs.
- Confirm category landing pages show products + correct filters.
- Confirm mega menu reflects the 8-hub structure.
- Confirm hidden/empty subcategories don't render (e.g., empty costume sub-branches).

---

## Technical details

**Source-of-truth contract:** Lovable's `catalog.ts` declares the visible menu shape; `editorialCategories.json` declares which Woo slugs map into each visible page; `categoryRedirects.ts` declares URL rewrites. Together they let Woo restructure freely without breaking storefront URLs. None of them touch product rows.

**Multi-category support:** already built into the schema (`category_ids` is an array). The category-pages query (`category-facets` + `products-list`) already filters with `category_slugs && '{slug}'` (array overlap), which means products belonging to N categories show on all N pages.

**"Hide empty submenus" rule (Costumes):** I'll add a `hideIfEmpty: true` flag to leaf entries in `catalog.ts` that gets honored by `MegaMenu` and `MobileNav`. Empty = `descendant_product_count === 0` from `woo_categories`.

**Custom Printing:** removed from `catalog.ts`. The `/shop/custom-printing` URL keeps working (data-driven page) but it's no longer in the nav. If you later want a service page, that's a separate small task.

**No DB migration required** — all table columns already exist. The sync flag is an edge-function arg, not a schema change.

**What I need from you to start:**
1. Confirm staging cleanup is done (or "do it now against current staging state").
2. Confirm: drop Custom Printing from menu — yes/no?
3. Any old slugs you renamed in staging that **aren't** in your old→new mapping list above? (If yes, paste them; otherwise I'll assume the list is complete.)

Once you confirm, I'll execute Steps 2 → 5 in one pass and run a verification pass.
