# Better Halloween filters + a modern filter & sort bar

Two parts: give Halloween the filters shoppers actually use, and give the filter/sort area across all category pages a cleaner, more modern look.

## Part 1 — Halloween filters

Today the Halloween page shows: Type, Theme, Gender, Size, Price, Color, plus a redundant Holiday/Occasion group (562 of the items are simply "Halloween"). Two real problems in the live data:

- Duplicate options in Type: "Costume" (286) and "Costumes" (227), "Napkin"/"Napkins", "Plate"/"Plates", "Balloon"/"Balloons". Shoppers see the same thing twice and each half hides products from the other.
- Options that don't belong on a Halloween page: Christmas, Birthday, Baby Shower, Graduation, Football, Luau.

New Halloween filter set, in this order:

1. Shop by type — grouped into friendly buckets: Costumes, Masks, Wigs, Makeup & FX, Props & Weapons, Animatronics & Decor, Balloons, Tableware, Party Favors, Accessories (hats, capes, tights)
2. Who it's for — Adult, Teen, Child, Toddler, Baby, Pet
3. Costume size — S / M / L / XL / XXL / One Size (with the existing size guide link)
4. Character — Spider-Man, Batman, Harry Potter, etc.
5. Theme — Horror & Scary, Superhero, Movie & TV, Princess, Pirate, Vintage, Funny
6. Color — Halloween-forward order: Black, Orange, Purple, Green, Red, White, Silver, Gold, then the rest
7. Price — slider over the real $1–$529 range with quick brackets (Under $10, $10–25, $25–50, $50+)
8. In stock only / On sale

Removed from this page: Holiday and Occasion (they add nothing here), and any option belonging to another holiday.

Duplicate/plural options get merged so "Costume" and "Costumes" become one option with the combined count, and picking it returns every matching product.

## Part 2 — Modern filter & sort look (all category pages)

- One calm control row: result count on the left; Filters, Sort, and view controls grouped on the right in matching pill controls with consistent height.
- Filters button: pill with a count badge, sticky under the header on phone and tablet so it's always in reach; on desktop the sidebar stays but gets tighter spacing and lighter dividers.
- Sort: cleaner labelled dropdown, most useful options first (Featured, Best sellers, Price low→high, Price high→low, Newest, On sale).
- Applied filters shown as removable chips directly under the bar, with a single "Clear all".
- Sidebar groups: smaller headers, per-group option counts, colour swatches for colour, inline search on long lists, scrollable long groups.
- Mobile drawer: full-height sheet, sticky "Show N results" button at the bottom, sticky group header at the top.
- Typography and spacing stay on the site's existing Outfit/Figtree system; desktop layout stays essentially as-is.

## Technical notes

- `src/config/categoryFilterRules.ts`: rewrite the `halloween` leaf allowlist to the eight groups above; add per-leaf value allowlists/exclusions so off-holiday values are hidden.
- New value-normalisation map (singular/plural + type buckets) applied in `src/lib/shop/facet-display.ts` when preparing facets, and mirrored in `supabase/functions/products-list` filter matching so a merged option queries every underlying value.
- Halloween-specific colour ordering and facet order via `FACET_ORDER` plus a per-category override.
- Price facet gets a range slider component fed by the existing `range` payload; quick brackets set min/max.
- UI work in `ShopToolbar.tsx`, `FilterDrawer.tsx`, `DynamicFilterSidebar.tsx`, `SortDropdown.tsx`, `QuickFilterBar.tsx`, plus the active-chips row on Shop and Search.
- Verify with Playwright at 390px, 820px, 1280px: zero horizontal overflow, filters reachable while scrolling, merged Type option returns the combined product count.
