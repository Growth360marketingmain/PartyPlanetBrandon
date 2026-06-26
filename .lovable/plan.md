# Site-Wide Product Normalization Layer

Build a clean shopping data layer in Supabase that sits between messy WooCommerce data and the customer-facing site. Woo stays untouched. Every filter, category page, search, and "Shop by X" page reads from clean, approved fields only.

## Architecture

```text
WooCommerce (raw, messy)
        │
        ▼
products (existing raw mirror)  ──►  classify-product engine  ──►  products_clean
                                              ▲                          │
                              filter_taxonomy ┤                          ▼
                       product_filter_overrides┘             Frontend (Shop, Search,
                                                              Filters, Shop by Color)
```

Priority order for every clean field:
1. Manual override (`product_filter_overrides`)
2. Approved cleaned data (locked rows)
3. Rule engine result
4. Raw Woo fallback (only if nothing else matches)

## Phased rollout

This is too large for one turn. Shipping in 4 phases so each is testable.

### Phase 1 — Foundation (this build)
Schema, taxonomy seed, rules engine, override system, sync hook. No frontend changes — site looks identical. You verify cleaned data via SQL spot checks.

### Phase 2 — Frontend cutover
Shop/category/search/Shop-by-Color/filter sidebar all switch to `products_clean` + `filter_taxonomy`. Old raw-tag filter code removed.

### Phase 3 — Admin dashboard `/admin/product-cleanup`
All tabs (Needs Review, Missing Color, Wrong Category Suspected, Conflicting Filters, Low Confidence, Approved, etc.). Approve / Edit / Ignore / Hide actions wired to `product_filter_overrides`.

### Phase 4 — AI assist + category-specific filter configs
Lovable AI fallback for low-confidence products. Per-category filter visibility (Balloons → balloon_type/size, Costumes → audience/size, etc.).

---

## Phase 1 details (what gets built now)

### Tables

**`products_clean`** — one row per Woo product. Every `clean_*` field from your spec: primary_category, subcategory, category_path, secondary_categories, product_type, color_family, theme, occasion, character, audience, size, material, pack_size, shape, brand, holiday, sport, team, balloon_type, balloon_size, inflation_eligible, pickup_eligible, shipping_eligible, delivery_eligible, price_range, availability_status, search_keywords, confidence_score, needs_review, review_reason, is_approved, hidden_from_filters, last_cleaned_at.

**`filter_taxonomy`** — locked approved values per filter group. Seeded exactly from your spec: 8 categories, 27 product types, 21 colors, 13 occasions, 18 themes, 11 audiences, 13 sizes, 10 materials, 14 pack sizes, 12 balloon types, 10 balloon sizes. Frontend only renders values present here.

**`product_filter_overrides`** — `(woo_product_id, field_name, override_value, note)`. Survives every Woo resync.

**`classification_rules`** — pattern → field → value → priority → confidence_weight. Tunable without code changes.

Skipping a separate `products_raw` — the existing `products` table already mirrors Woo. `products_clean` joins on `woo_product_id`.

### Rules engine (`supabase/functions/classify-product`)

Per product:
1. Load overrides → fill those fields first, mark locked.
2. Run rules against title → short_description → woo attributes → woo categories → woo tags (priority order).
3. Normalize matches against `filter_taxonomy`. Unknown values discarded, never invented.
4. Score confidence per field. Conflicting signals → `needs_review = true` with `review_reason`.
5. Compute fulfillment eligibility from existing rules (inflated mylar = pickup only, bagged latex = ship/pickup no delivery, bouquets = pickup/delivery only).
6. Compute `price_range` bucket + `availability_status` from stock.
7. Build `search_keywords` from clean fields + character + theme + occasion.

Color detection priority: title → Woo color attribute → tags → categories. ≥3 distinct color signals → `Multicolor`. 2 conflicting → flag review.

### Sync integration
- `woo-sync-runner` triggers classification per product after upsert.
- Backfill function reclassifies the entire catalog on demand.
- Override-protected fields never overwritten.

---

## What you see after Phase 1
- Tables populated for all ~8,600 products.
- SQL spot-check report of 20 sample products so you can confirm the classifier.
- Zero customer-visible changes.

Then we move to Phase 2 cutover.

## Out of scope for Phase 1
- Admin dashboard UI (Phase 3).
- AI fallback (Phase 4).
- Removing existing filter code (Phase 2).
- Category-specific filter configs (Phase 4).

Approve this and I ship Phase 1.