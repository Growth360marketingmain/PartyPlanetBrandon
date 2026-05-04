# Auto-categorize Woo products into the editorial catalog

Right now the storefront only renders products that Woo has tagged with a matching category slug (e.g. `balloons`, `costumes`). Anything in `Uncategorized` — or assigned only to a child taxonomy that isn't in our editorial tree — won't show up under the right top-level section. This plan adds a smart classifier so every product lands somewhere sensible without manually re-tagging the Woo store.

## What changes

1. **Slug alias map (editorial → Woo).** A single config file that maps each editorial slug (`balloons`, `birthdays`, `costumes`, `seasonal`, `party-supplies`, `themes-occasions`, `custom-printing`) to one or more Woo category slugs that should roll up into it. Example: `seasonal` ← `halloween`, `christmas`, `easter`, `valentines`, `4th-of-july`, etc. This is the source of truth for "what counts as Seasonal."

2. **Keyword fallback rules.** For each editorial section, a short list of name/description keywords used only when a product has no matching Woo category. Example: a product named "Pumpkin Bucket" with no Woo category gets routed to `seasonal`. Conservative rules — we'd rather under-classify than mislabel.

3. **Uncategorized bucket.** A visible "More Party Goods" (or similar) section on `/shop` for products that match nothing. Better than hiding them, and easy to scan when adding new rules.

4. **Edge function update (`woo-products`).** Add an optional `editorial=<slug>` query param. The function:
   - Resolves the editorial slug to its Woo alias list, fetches products from each, dedupes by id.
   - For Uncategorized requests, fetches the Uncategorized Woo category and applies keyword rules server-side.
   - Keeps the existing `category=<slug>` behavior for direct Woo lookups.

5. **Frontend wiring.**
   - `WooProductCategorySection` gains an `editorial` prop and uses it on the homepage.
   - `Shop.tsx` uses the same resolver so `/shop/seasonal` shows everything from all seasonal sub-cats plus keyword matches.
   - Category rail and mega menu already show the full editorial catalog (fixed last turn) — no changes needed there.

6. **Dev visibility.** A small `/admin/uncategorized` page (no auth, just hidden) that lists products currently falling into the Uncategorized bucket so you can see at a glance what needs a Woo category or a new keyword rule. Optional but cheap.

## Technical details

- New file: `src/config/categoryRouting.ts` with `EDITORIAL_TO_WOO: Record<string, string[]>` and `KEYWORD_RULES: Array<{ editorial: string; patterns: RegExp[] }>`.
- Edge function fetches from Woo Store API in parallel (one request per alias slug), merges, dedupes, sorts by `popularity`, then slices to `per_page`.
- 5-minute in-memory cache key becomes `editorial|category|per_page|page`.
- Keyword classification runs only when `editorial=uncategorized` to keep normal section requests fast and predictable.
- Aliases are easy to extend — adding a new Woo subcategory to a section is a one-line change.

## What I need from you

A quick gut check on the seasonal/keyword rules before I commit them. Once approved I'll:

1. Build the routing config with sensible defaults pulled from your current Woo taxonomy.
2. Update the edge function and frontend.
3. Wire homepage sections (`Seasonal`, `Party Supplies`, etc.) so they actually show products.
4. Show you the Uncategorized list so we can iterate on the keyword rules together.

Approve and I'll ship it.
