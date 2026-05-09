## Goal

If a product's **name** contains a birthday subcategory keyword (e.g. "Bluey", "Sonic", "Barbie", "Batman", "Bluey Mylar Balloon"), automatically include it in that birthday subcategory on the storefront — without touching the data in WooCommerce.

So a product named *"Bluey 32" Mylar Balloon"* will appear under **Birthdays → Bluey** even if Woo only has it tagged as "Mylar".

## How it will work

We already have a column `products.derived_category_slugs` that the storefront treats as additional category memberships. Today it's populated by the `classification-apply` flow. We'll extend that derivation to include **name-based birthday matches**.

### 1. Source of truth for character/birthday subcats
The list already lives in `supabase/functions/_shared/editorialCategories.json` under `"birthdays"` (sonic, avengers, baby-shark, barbie, batman, bluey, cars, coco-melon, encanto, dr-seuss, etc.).

We'll build a derived keyword map from that list:
- slug → display keywords (e.g. `bluey` → `["bluey"]`, `coco-melon` → `["cocomelon", "coco melon", "coco-melon"]`, `baby-shark` → `["baby shark"]`, `disney-princess` → `["disney princess", "princess"]`).
- Stored in a small new file `supabase/functions/_shared/birthdayCharacterKeywords.ts` so we can hand-tune aliases (Woo product names rarely match a slug 1:1).

### 2. New helper: `deriveBirthdayCategories(name)`
Returns the list of birthday subcategory slugs whose keywords appear as **whole-word matches** in the product name (case-insensitive, accent-folded). Conservative: only matches on `name` (not description) to avoid false positives like "perfect for batman fans" in marketing copy.

### 3. Where it gets applied
Two write paths populate `derived_category_slugs` today; we'll hook into both so new and existing products get covered:

- **`supabase/functions/woo-sync/index.ts`** (and `woo-resync-product`, `woo-webhook`) — on every product upsert, merge `deriveBirthdayCategories(name)` into `derived_category_slugs`.
- **`supabase/functions/classification-apply/index.ts`** — include the same merge so a re-run backfills the whole catalog.

A one-shot SQL migration will also backfill existing rows so the change is visible immediately without waiting for a sync:

```sql
update products set derived_category_slugs =
  array(select distinct unnest(derived_category_slugs || <derived from name>));
```
(actual backfill will run via the edge function for safety — the migration just adds an index if missing.)

### 4. Storefront — no changes needed
`category-facets` and `products-list` already read `derived_category_slugs` when filtering by category, so once the column is populated the Bluey balloon shows up under `/birthdays/bluey` automatically. Same for `/balloons/mylar` (it keeps its existing membership).

### 5. Stays in sync automatically
Because the derivation runs on every Woo sync/webhook, future products named "Bluey ..." land in the Bluey subcategory the moment they're synced — no manual tagging.

## Edge cases handled

- **Multiple matches**: a name like "Bluey & Bingo" can land in both `bluey` and (if added) `bingo`.
- **Word boundaries**: "Cars" only matches as a whole word so "Cars" the movie doesn't catch "carseat" / "cards".
- **Ambiguous tokens**: short/common words ("DC", "20s") are kept in a deny-list unless surrounded by clarifying tokens.
- **Non-balloon products**: rule applies catalog-wide — a Bluey plate also rolls up. (Confirm if you want to restrict to balloons only.)

## Question before I implement

1. Apply to **all products** or **balloons only**?
2. Should I also match on **tags** and **short_description**, or **name only** (safer)?
3. Want me to add an admin page/CSV to tune the keyword aliases, or is editing the TS file fine for now?
