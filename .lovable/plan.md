# Fix Product Categorization + Filters (Site-Wide)

## The problem I found

- **4,548 products (38% of catalog)** sit in Woo's "Uncategorized" — they were never given real Woo categories, so our classifier has nothing to work with.
- **6,816 products (57%)** are flagged `needs_review` in `products_clean`.
- **2,612 products** landed in "Party Supplies" with **no subcategory** — that's why Costumes/Themes/Seasonal look sparse and Party Supplies is a dumping ground.
- Subcategories like Superhero (2), Sports (4), Sweet 16 (5), Halloween (84) are clearly under-populated vs. what's really in the catalog.

The current classifier (`public.classify_product`) is pure regex on titles/tags. It's fast but blind — if a title says "Boys Ninja Costume Age 8" without the right keyword hits, it falls through to Party Supplies with no facets.

## The fix

Replace the regex-only pass with an **AI classification pipeline** using Lovable AI (`google/gemini-2.5-flash` — free through Oct 13, cheap after). It reads the full product title + short description + existing tags and returns a strict JSON with every field the filters need.

### 1. New edge function: `classify-products-ai`

- Accepts `{ mode: "all" | "review" | "uncategorized" | "single", woo_id?, batch_size?, offset? }`.
- Pulls products in batches of 25, sends one AI call per batch with a schema-enforced JSON response listing:
  - `primary_category` (Balloons / Costumes / Tableware / Party Supplies / Themes & Occasions / Seasonal & Holiday)
  - `subcategory`, `product_type`, `color_family` (+ secondary colors), `theme`, `occasion`, `holiday`, `audience`, `character`, `brand`, `size`, `material`, `pack_size`, `balloon_type`, `balloon_size`, `keywords`
  - `confidence` (0–1)
- Writes results directly to `products_clean` (bypasses the regex classifier), sets `needs_review=false` when confidence ≥ 0.7.
- Respects existing `product_filter_overrides` (re-applies them after write).
- Handles 429/402 from the AI gateway with backoff + surfaces status to caller.
- Runs long jobs with `EdgeRuntime.waitUntil` and logs progress into a new lightweight `classification_runs` row.

### 2. Category assignment fallback

For products still stuck in Woo "Uncategorized" after AI classification, insert rows into `product_category_assignments` so they show up on the correct shop category pages (the products-list edge function already reads that table).

### 3. Filter facet population

`products_clean` already has all facet columns (color, theme, occasion, character, audience, holiday, balloon_type/size, pack_size, material, price_range, availability). The AI pass fills the blanks so the sidebar filters actually have values to offer on every category page.

### 4. Admin trigger UI

Add a small panel on the existing admin classification page (or `/admin/classification`) with three buttons:
- **Reclassify all products** (~12k, runs in background, ~20–40 min)
- **Reclassify review queue only** (~6.8k)
- **Reclassify Uncategorized only** (~4.5k)

Shows live progress (count processed / total, current batch, errors).

### 5. After the run

- Re-run `refresh_category_coverage()` so category pages update their counts and visibility flags.
- Verify a few sample subcategories (Superhero, Sports, Sweet 16, Halloween, Men's/Women's/Kids Costumes) return the expected volume.

## Technical details

- **Model**: `google/gemini-2.5-flash` via Lovable AI Gateway (`LOVABLE_API_KEY` already set). Structured output via `tools` + `tool_choice` for guaranteed JSON.
- **Cost**: ~12,000 products / 25 per batch = ~480 calls. Flash pricing is negligible; free until Oct 13, 2026.
- **Speed**: Batches run in parallel (concurrency 5) → ~15–30 min for full catalog.
- **Idempotent**: Re-running only touches products where AI confidence beats existing confidence, or when explicitly re-forced.
- **Safety**: Overrides in `product_filter_overrides` are re-applied via existing `apply_product_overrides` after each write, so any manual admin corrections survive.

## Files touched

- **New**: `supabase/functions/classify-products-ai/index.ts`
- **New**: `src/pages/admin/AIClassification.tsx` (small admin trigger page) + route entry
- **Edit**: `supabase/config.toml` (register the new function; verify_jwt=true, admin-gated)
- **Migration**: none required — reuses existing `products_clean`, `classification_runs`, `product_category_assignments`.

## What you'll see after

- Costume subcategories (Men's / Women's / Kids) return hundreds to thousands of correctly-tagged items instead of relying on name-regex fallback.
- Themes like Superhero, Sports, Sweet 16, Horror, Bachelorette fill out with the real inventory.
- Every shop page shows working filter facets (color, theme, character, audience, price, availability) populated from real data.
- Party Supplies stops being a catch-all — items move to their true category.
