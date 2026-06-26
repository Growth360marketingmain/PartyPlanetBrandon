# Category Coverage System

Make every customer-facing category either *populated* or *hidden* — without touching WooCommerce. Products can live in many frontend categories at once via a clean assignments layer.

## Goals
1. No empty category ever shown to a shopper (nav, mega menu, mobile, footer, homepage rails, category cards).
2. Products can appear in multiple frontend categories (primary + secondaries) driven by rules/aliases, not Woo.
3. An admin dashboard at `/admin/category-coverage` to see gaps, accept suggestions, and force show/hide.
4. Manual overrides always win and survive Woo sync.

---

## Phase 1 — Data layer (Supabase)

New tables (all with grants + RLS, admin-only writes via `has_role(uid,'admin')`):

**`category_aliases`**
- `category_id` (fk → `woo_categories.id`)
- `alias_term` (text, lowercased, unique per category)
- `match_type` (`exact` | `contains` | `regex` | `tag`)
- `confidence_weight` (numeric 0–1, default 0.7)

**`product_category_assignments`**
- `woo_product_id` (fk → `products.woo_id`)
- `category_id` (fk → `woo_categories.id`)
- `assignment_type` (`primary` | `secondary` | `seasonal` | `theme` | `color` | `product_type`)
- `assignment_source` (`manual` | `rule` | `alias` | `raw_woo` | `ai_assisted`)
- `confidence_score` (numeric)
- `approved` (bool, default false), `needs_review` (bool), `manual_override` (bool)
- `review_reason` (text), `updated_at`
- Unique on (`woo_product_id`, `category_id`)

**`category_coverage`**
- `category_id` (pk, fk → `woo_categories.id`)
- `category_name`, `category_path`
- `product_count` (int)
- `visible_on_frontend` (bool)
- `force_visible` (bool, manual override → always show)
- `force_hidden` (bool, manual override → always hide)
- `minimum_products_required` (int, default 1)
- `status` (`good` | `low_coverage` | `empty` | `hidden` | `needs_review`)
- `last_checked_at`

**Extend `products_clean`**
- `clean_secondary_categories text[]` (slugs, derived during classify)

## Phase 2 — Coverage + assignment engine (SQL functions)

1. **`refresh_category_coverage()`** — recomputes `product_count`, `status`, and `visible_on_frontend` per the thresholds below. Honors `force_visible`/`force_hidden`. Runs after every Woo sync and nightly.
2. **`suggest_products_for_category(category_id)`** — returns ranked candidates by matching against `products_clean.clean_search_keywords`, raw title/tags/categories, and `category_aliases`. Stores results into `product_category_assignments` with `approved=false, needs_review=true`.
3. **`apply_approved_assignments()`** — fans approved assignments into `products_clean.clean_secondary_categories` so storefront queries see them.
4. Extend `classify_product()` to write derived secondary categories (color, theme, occasion, character → matching category slugs) when confidence ≥ 0.6.

**Default visibility thresholds**
- 0 products → hidden everywhere on frontend
- 1–2 → category page only (hidden from nav/mega menu)
- 3–4 → category page + mega menu (hidden from main nav)
- 5+ → visible everywhere

`force_visible`/`force_hidden` bypass all thresholds.

## Phase 3 — Storefront wiring

- `useHydratedCatalog` filters categories using `category_coverage.visible_on_frontend` at each menu tier (nav vs mega vs mobile vs footer vs homepage rails) instead of raw `product_count`.
- `products-list` edge function: when querying a category, match products where the category appears in `category_ids` **OR** in `clean_secondary_categories` (after `apply_approved_assignments` has fanned them out).
- Direct-URL category pages still render even if hidden from nav (graceful — render products if any, else show a friendly "coming soon" with related suggestions).

## Phase 4 — Admin dashboard `/admin/category-coverage`

Single page protected by `RequireAdmin`:
- Table of every category: name, path, product count, status badge, visibility (nav/mega/page), force toggles.
- Filter chips: Empty · Low coverage · Hidden · Needs review · Good.
- Row expand → "Suggested products" panel (calls `suggest_products_for_category`), with **Approve all** and per-row Approve / Reject.
- Inline edit minimum threshold per category.
- Aliases manager (add/remove alias terms per category) with a "Re-suggest" button that re-runs matching.
- "Recompute coverage" button → invokes `refresh_category_coverage()`.

## Phase 5 — Sync hardening

- Woo sync runner calls `refresh_category_coverage()` at the end of every batch.
- Sync never deletes rows in `product_category_assignments` where `manual_override = true` or `approved = true`.
- Priority order when resolving a product's effective categories: manual override → approved assignment → rule/alias → raw Woo fallback.

---

## Rollout order (so you see value fast)
1. Migration: tables + grants + RLS + extended `products_clean` column.
2. SQL: `refresh_category_coverage` + storefront filter wired into `useHydratedCatalog` → **empty categories disappear from nav today**.
3. Edge function update: `products-list` honors `clean_secondary_categories`.
4. SQL: `suggest_products_for_category` + seed `category_aliases` for the worst offenders (Fourth of July, Football, Wigs, Table Covers, Foil Balloons).
5. Admin page `/admin/category-coverage` with suggestions + approve flow.
6. Hook coverage refresh into the Woo sync runner.

## Technical notes
- All new tables: `GRANT SELECT` to `authenticated` only where admin policies allow; writes restricted to `has_role(uid,'admin')`; `service_role` full access for edge functions.
- `category_coverage` is fully derived — safe to truncate and rebuild.
- No WooCommerce writes anywhere. Woo stays the source of truth for product data; this layer only decides *where* products appear on the storefront.

Want me to start with Phase 1 + 2 (the migration and the immediate "hide empty categories" win), or build all phases in order?
