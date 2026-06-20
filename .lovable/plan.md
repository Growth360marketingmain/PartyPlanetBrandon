
## Goal

Restructure the storefront to your 10-hub plan (Balloons, Balloon Bouquets, Party Supplies, Custom Printing, Costumes, Holidays & Seasonal, Themes & Occasions, Graduation, Party Rentals, Sale/Clearance), wire filters only where real data exists, fix naming, hide internal categories. In parallel, give you a prioritized WooCommerce cleanup checklist for the 1,759 uncategorized products and the missing attributes.

## What I'll change on the Lovable side

### 1. `src/config/catalog.ts` — menu structure
- **Add** `custom-printing` hub (currently hidden — promote to menu with sub-tabs: Banners, Signs, Yard Signs, Stickers, Apparel, Cake Toppers, Other). Real children populate from Woo once products are tagged.
- **Add** `party-rentals` hub (Tables, Chairs, Tents, Linens, Concession, Inflatables, Decor Rentals). Empty until Woo categories exist — page renders "Coming soon — call to inquire" until products are assigned.
- **Add** `sale` hub. Auto-populated from any product with `sale_price != null`. No Woo work needed.
- **Rename** `seasonal-holiday` → display name "Holidays & Seasonal" (slug stays for backward compat; redirect already in place).
- **Fix naming**: `airforce` → "Air Force" (already done), `june-10th` → "Juneteenth" (with redirect).
- **Hide from menu** (mark `hideInMenu: true`): `balloon-shapes-bouquet`, `standard-bouquet-toppers`, `balloon-numbers-toppers`, `latex-balloons-builder`, `super-shape-bouquet-toppers`, `balloon-weights-bouquet`. They remain valid URLs for internal use but disappear from MegaMenu/MobileNav/sidebar.
- **Reorder hubs** to your priority: Balloons → Balloon Bouquets → Party Supplies → Custom Printing → Costumes → Holidays & Seasonal → Themes & Occasions → Graduation → Party Rentals → Sale.

### 2. `src/config/categoryFilterRules.ts` — filters (real data only)
Per your "Only build filters with real data" choice, I wire facets that already exist on `products`:

| Page | Filters wired |
|------|---|
| Balloons (root) | color_family, balloon_type, size_group, size_norm, price, on_sale |
| Latex Balloons | color_family, size_norm, pack_count, price |
| Foil/Mylar | color_family, size_group, material, theme, character_name, price |
| Number/Letter | color_family, size_norm, material, price |
| Balloon Shapes | shape, color_family, size_norm, price |
| Balloon Bouquets | occasion, theme, color_family, price |
| Birthday root | character_name, age_group, color_family, theme, product_type_norm, price |
| Character Birthday | character_name, age_group, color_family, price |
| Milestone | age_group, color_family, theme, price |
| Graduation root | tags_norm (school), product_type_norm, color_family, price |
| HS / College | tags_norm, color_family, product_type_norm, price |
| Holidays & Seasonal | holiday, product_type_norm, color_family, theme, price |
| Party Supplies | product_type_norm, color_family, theme, pack_count, material, price |
| Tableware leaves | color_family, theme, pack_count, material, price |
| Costumes root | audience_gender, age_group, size_norm, theme, character_name, color_family, price |
| Themes & Occasions | theme, occasion, tags_norm, color_family, price |
| Custom Printing | product_type_norm, color_family, price *(thin until Woo attributes land)* |
| Party Rentals | product_type_norm, price *(thin until Woo attributes land)* |
| Sale | category (multi-select), color_family, price |

I am **not** wiring these (no data yet, per your choice): Same-Day Available, Delivery/Pickup, Customizable, Class Year, School Colors, Turnaround Time, Indoor/Outdoor, Upload Required, In Stock (toggle exists separately), Inflation Option (already a PDP selector, not a filter), Brand, Finish/Style, Costume Type, Gender/Style. These move into the "Woo work to unlock" checklist below.

### 3. `src/config/categoryRedirects.ts` — backward compat
- Add `june-10th` → `juneteenth`.
- Add `holidays-seasonal` → `seasonal-holiday` (and reverse-friendly).
- Add `party-rental` → `party-rentals`.
- Add `clearance` → `sale`.
- Keep every existing redirect (never prune SEO links).

### 4. `supabase/functions/_shared/editorialCategories.json`
- Add `party-rentals` alias list (empty array initially; you add Woo slugs as you create them).
- Add `sale` (special — handled via `sale_price IS NOT NULL` filter in the products-list edge function, not slug aliases).
- Add `custom-printing` deeper aliases for banners/signs/etc once you confirm Woo slugs.
- Add `juneteenth` aliases (`june-10th`, `juneteenth`).

### 5. Sale page wiring (edge + UI)
- Extend `supabase/functions/products-list/index.ts` to recognize `?category=sale` as "all products where `sale_price IS NOT NULL AND sale_price < regular_price`". No DB change needed — column already exists.
- `Shop.tsx` already renders any `/shop/<slug>` — Sale gets a small custom intro ("Up to X% off — limited time") computed from the result set.

### 6. Hide-empty-leaf flag in nav components
- `MegaMenu.tsx`, `MobileNav.tsx`, `CategorySidebar.tsx` already read `catalog.ts`. Add support for the new `hideInMenu` flag and continue honoring `descendant_product_count === 0` to hide empty subcategories (Custom Printing / Party Rentals leaves stay invisible until populated).

## Technical details

- No DB migration needed. `sale_price` column already exists on `products`. `category_filter_config` table is the admin override; this PR only changes the **frontend allowlist** so even if the DB drifts, nothing off-spec leaks through.
- `products-list` edge function gets one branch: `if (slug === 'sale') filter by sale_price`. ~10 LOC.
- `category-facets` edge function unchanged — facet computation already uses array-overlap on `category_slugs`, which works for any new hub once products carry the slug.
- `categoryRouting.ts` `EditorialSlug` union expands to include `party-rentals` and `sale`.

## Woo cleanup checklist (you do this in WP admin, in parallel)

I'll write this to `docs/WOO_CLEANUP_CHECKLIST.md` in the repo so you can check items off as you go. Highlights:

**P0 — unblocks the most products**
1. Bulk-categorize the 1,759 Uncategorized. The top buckets (from your top-tags sheet) are almost certainly costumes, seasonal, and tableware. I'll include a SQL-friendly classifier script the storefront can run as a "suggested category" preview, but final assignment happens in Woo.
2. Merge `Colour` → `Color` attribute. Re-save affected products.
3. Rename `Bouquet's` → `Balloon Bouquets`; `Seasonal` → `Holidays & Seasonal`; `Airforce` → `Air Force`; `June 10th` → `Juneteenth`.
4. Hide from menu (set Woo category `display = subcategories` or remove from nav): `Balloon Shapes Bouquet`, `Standard/Super Shape Bouquet Toppers`, `Balloon Numbers Toppers`, `Latex Balloons Builder`, `Balloon Weights Bouquet`.

**P1 — global attributes to create**
Color · Occasion · Theme · Holiday · Product Type · Age/Milestone · School/College · Class Year · Balloon Type · Balloon Size · Balloon Shape · Brand · Finish · Inflation Option · Adult/Child/Toddler · Costume Size · Costume Type · Customizable (yes/no) · Same-Day Available (yes/no) · Pickup/Delivery (multi) · Turnaround Time · Indoor/Outdoor · Upload Required.

**P2 — content (images + descriptions)**
5,381 missing images and ~8,400 missing descriptions is mostly a vendor-feed / bulk-import problem. I'll flag the highest-traffic missing assets in a separate report once the categories are clean.

## Out of scope (call out)
- No edits to `products` table rows (price, stock, images, normalized fields).
- No Woo admin changes — only the cleanup checklist.
- No new payment/shipping integration.
- Hero/PDP/cart visual styling stays as-is from the Emerald Prestige direction.

## Verification after I ship
- Spot-check the 10 hubs render and the menu order matches.
- Confirm `/shop/sale` returns only discounted products.
- Confirm `/shop/holidays-seasonal` 301s to `/shop/seasonal-holiday`.
- Confirm hidden internal categories no longer appear in MegaMenu/Mobile/Sidebar.
- Confirm filters per page match the table above.
