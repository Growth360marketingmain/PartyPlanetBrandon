
# Automatic WooCommerce Category Filter System

Goal: every category page shows only the sidebar filters approved for that category, with counts, hidden-empty values, chips, mobile drawer, and URL state. Woo stays the source of truth; Lovable only stores derived filter assignments keyed on the Woo product ID.

## What already exists (reuse, don't rebuild)

- `products`, `product_variations` — Woo mirror (Woo `id` = `woo_id`).
- `woo_categories` — category tree + counts.
- `products_clean` — per-product derived filter columns (color, size, theme, etc.) with `confidence_score`, `needs_review`, `hidden_from_filters`, tied to `woo_product_id`.
- `filter_taxonomy` — approved filter values per group with synonyms/slugs.
- `normalization_dictionary` — raw → normalized mappings.
- `normalization_unmapped` — unknown terms log.
- `category_filter_config` — per-category sidebar config (already used by `category-facets` edge fn).
- `woo-webhook` edge fn — already handles `product.*` / `product_variation.*` and refreshes `products`. Realtime is already enabled on `products`, `product_variations`, `woo_categories`.

## What's missing

1. Config isn't loaded from the uploaded plan — populate `category_filter_config` for all 229 category paths + facet order from the "Category Filter Plan" sheet, and seed the attribute master + normalization synonyms from "Attribute Master" / "Filter Values".
2. Webhook fires product upsert but does not automatically re-derive `products_clean` for that product. Missing an "extract + normalize + classify" step on product create/update.
3. Sidebar in the frontend `Shop` grid does not read from `category_filter_config` — filters are ad-hoc / global. Needs a category-driven `Sidebar` renderer.
4. No admin review queue UI for medium/low-confidence assignments.
5. No admin dashboard with sync stats, missing filters, and manual reprocess buttons.

## Plan

### 1. Seed configuration from the uploaded xlsx (one-time import)

Migration + an admin edge fn `filter-config-import` that:
- Reads `/mnt/user-uploads/ecommerce_category_sidebar_filter_plan.xlsx` server-side (bundled as JSON in the edge fn).
- Upserts `category_filter_config` rows keyed by `category_slug` (Woo category slug) with `{facet_key, position, enabled}` derived from the plan (Filter 1..6 per row). Sets `applies_to_root` for root-level rules.
- Upserts `filter_taxonomy` values and `normalization_dictionary` synonyms parsed from Attribute Master + Filter Values suggestions. Existing rows preserved via `on conflict (filter_group, filter_value)` and `(kind, raw_value)`.
- Records cleanup flags (Cleanup Flags sheet) into the review queue so admins see the 63 pre-flagged products.

Rule enforcement stored in `category_filter_config`:
- Character-specific category → suppress `character` facet.
- Color-specific category (Shop by Color children) → suppress `color`.
- Size-locked category (e.g., 11 Inch Latex) → suppress `size`.
Drives the "hide filter that category already fixes" behavior.

### 2. Automatic per-product filter derivation

New edge fn `product-classify` (idempotent, POST `{woo_id}` or `{woo_ids: []}`):
- Loads Woo product + variations from `products` / `product_variations` (already synced).
- Signals scanned: name, short/long description, categories, tags, attributes (parent + variation), SKU, brand.
- For each filter group used by any of the product's categories: match candidate raw values against `normalization_dictionary` (exact, slug, fuzzy via existing `pg_trgm`), then require the normalized value to exist in `filter_taxonomy`.
- Confidence tiers:
  - `>=0.85` high → write to `products_clean.clean_*` and mark not needing review.
  - `0.55–0.85` medium → write value + `needs_review=true`, `review_reason`.
  - `<0.55` low → do NOT write, log to `normalization_unmapped`, add review row without value.
- Variation-level values (sizes, colors from variations) get aggregated into `products_clean.clean_secondary_categories` / `clean_size` / `clean_color_secondary` arrays so filters can match any variation.
- Multi-category support: derivations are per product (not per category), and the sidebar chooses which of the product's derived values to show based on the category context.

Wire-in:
- `woo-webhook` (`product.updated`, `product.created`, `product_variation.*`): after upserting the product, `EdgeRuntime.waitUntil(invoke("product-classify", { woo_id }))`.
- Daily reconciliation (`woo-sync` kind=`reconcile`): after each batch, enqueue classify for changed IDs.
- Deletion: on `product.deleted`, cascade-remove `products_clean` row (already tied to `woo_product_id`).

### 3. Category-driven sidebar on the storefront

- New helper `src/lib/filters/loadCategoryConfig.ts` — fetches `category_filter_config` for the current category path, falling back to nearest ancestor if the leaf has no explicit config.
- New component `src/components/shop/CategorySidebar.tsx` — renders only the facets returned by config, in order, using data from `category-facets` edge fn (already exists). Features:
  - Zero-count values hidden.
  - Per-value product count.
  - Multi-select checkboxes; single-select for Price range slider.
  - Active-filter chips with individual remove + "Clear all".
  - URL state via `useSearchParams`; sort preserved when filters change.
  - Mobile: `Sheet` drawer trigger.
  - No full page reload — React Query invalidation.
- `Shop` page swaps its current filter panel for `<CategorySidebar categoryPath={...} />`.
- Extend `category-facets` edge fn: accept the category path, join `products_clean` filtered by that category's product set, apply category-level facet suppression rules, and return `{facet_key, values: [{value,label,count}]}[]`.

### 4. Admin review + control center

New route `/admin/filters`:
- Dashboard: last sync, imported count, indexed count, review queue size, missing categories, missing values, duplicate values, webhook errors (from `sync_runs`).
- Buttons: Manual Sync Product (by ID/SKU), Rebuild Category Filters, Full Catalog Reconciliation, Reclassify one/one-category/all.
- Review queue table: product name, Woo ID, SKU, category, filter, suggested value, confidence, reason, actions (Approve → writes to `products_clean` and promotes synonym to `normalization_dictionary` with `source='admin'`, Edit, Ignore).
- Deep-link "View in WooCommerce" using `WOO_STORE_URL` + Woo ID.

### 5. Restrictions enforced in code

Every write path double-checks:
- Never `PUT`/`POST` back to Woo from classification.
- Filter values written to `products_clean` must exist in `filter_taxonomy` for their group.
- Category-config lookup refuses to render an unapproved filter for a category.
- Approvals in the review queue only update Lovable tables, never Woo.

## Technical details

### New / changed tables (single migration)

- `category_filter_config`: add columns `suppressed_facets text[]`, `category_path text`, `woo_category_id bigint` — bind by Woo category id, path, or root.
- New `filter_review_queue`:
  - `woo_product_id bigint`, `sku text`, `product_name text`, `category_path text`,
  - `filter_group text`, `suggested_value text`, `confidence numeric`, `reason text`,
  - `status text default 'pending'` (`pending|approved|edited|ignored`),
  - `resolved_by uuid`, `resolved_at timestamptz`, standard timestamps.
  - RLS: admin-only via `has_role(auth.uid(), 'admin')`; GRANTs to authenticated + service_role.
- New `filter_sync_errors`: lightweight append log for classification failures (`woo_product_id`, `phase`, `error`, `created_at`).

### New edge functions

- `filter-config-import` (admin) — one-shot importer for the xlsx plan.
- `product-classify` (service-role, invoked from webhook + admin) — the normalization + assignment engine.
- `filter-admin-stats` (admin) — dashboard metrics.
- `filter-admin-review` (admin) — approve/edit/ignore endpoints.

### Frontend

- `src/components/shop/CategorySidebar.tsx`, `src/components/shop/FilterChips.tsx`, `src/lib/filters/*`.
- `src/pages/admin/FilterAdmin.tsx` + review-queue table components under `src/components/admin/filters/`.
- Existing `useRealtimeStorefront` already invalidates the product query when `products` / `product_variations` / `woo_categories` change, so the sidebar auto-refreshes after webhook classification.

### Rollout order

```text
1. Migration: category_filter_config columns, filter_review_queue, filter_sync_errors.
2. filter-config-import edge fn + one-shot invocation (seeds config, taxonomy, synonyms, cleanup flags).
3. product-classify edge fn + hook into woo-webhook and woo-sync reconcile.
4. Backfill: invoke product-classify for all existing products in batches.
5. CategorySidebar + Shop integration.
6. /admin/filters dashboard + review queue.
```
