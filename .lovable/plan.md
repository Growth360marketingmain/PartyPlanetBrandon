
# Plan: Adopt your new category taxonomy on the storefront

You'll do the Woo edits. This plan covers everything I do on the storefront side so the moment you sync, the menu, filters, breadcrumbs, and old URLs all work. **Bouquets are untouched — the bouquet builder, slots, and existing `bouquets` slug all stay as-is.**

---

## New top-level structure I'm building toward

```text
Balloons (balloons)
├── Latex Balloons              latex-balloons
├── Foil/Mylar Balloons         foil-mylar-balloons
├── Number Balloons             number-balloons
├── Letter Balloons             letter-balloons
├── Balloon Shapes              balloon-shapes
├── Specialty Balloons          specialty-balloons
└── Balloon Accessories         balloon-accessories

Balloon Bouquets (balloon-bouquets)        ← NEW top-level (replaces nested "bouquets")
├── Birthday Balloon Bouquets   birthday-balloon-bouquets
├── Graduation Balloon Bouquets graduation-balloon-bouquets
├── Latex Balloon Bouquets      latex-balloon-bouquets
├── Foil Balloon Bouquets       foil-balloon-bouquets
├── Premium Balloon Bouquets    premium-balloon-bouquets
└── Custom Balloon Bouquets     custom-balloon-bouquets
   (the bouquet BUILDER product page is unchanged)

Birthday Balloons (birthday-balloons)      ← merged from old "birthdays"
├── Kids Birthday Balloons        kids-birthday-balloons
├── Adult Birthday Balloons       adult-birthday-balloons
├── Milestone Birthday Balloons   milestone-birthday-balloons
└── Character Birthday Balloons   character-birthday-balloons

Graduation Balloons (graduation-balloons)
├── General Graduation Balloons   general-graduation-balloons
├── High School Graduation        high-school-graduation-balloons
├── College Graduation            college-graduation-balloons
└── School Spirit                 school-spirit

Seasonal & Holiday (seasonal-holiday)
   Halloween · Christmas · New Year's · Valentine's · Easter
   St. Patrick's · Thanksgiving · Mother's Day · Father's Day
   (each gets the "-party-supplies" or "-balloons-gifts" slug per your doc)

Party Supplies (party-supplies)
   Candles · Gift Bags · Party Favors · Piñatas · Streamers
   Sashes · Tiaras & Crowns · Tissue Paper · Wrapping Paper
   Beads · Buttons · Party Curtains · Hair Spray · Paper Shred
   Puff Balls · Silly String · Catering Supplies

Costumes (costumes)
   Men's · Women's · Kids · Costume Accessories
   Horror · Funny · Superhero · Movie & TV · Theme · Beach & Tropical

Custom Printing (custom-printing)          ← stays flat
```

Everything not listed above becomes a **filter / attribute**, not a category:
- Sizes (5", 11", 17", 24", 36", 260Q, Standard, Jumbo, Jumbo Plus)
- Shapes (Heart, Round, Star, Orbz, Cubez, Diamondz)
- Age milestones (16th–100th)
- Characters (Bluey, Mario, Barbie, Frozen, Spiderman, Paw Patrol, etc.)
- Schools (FSU, UCF, Armwood, etc.)
- Decades (1920s, 1970s, 1980s, 1990s)
- Colors (already attribute-driven)

---

## What I'll change on the storefront

### 1. Rewrite `src/config/catalog.ts`
Replace the entire CATALOG with the new tree. Drop ~120 nodes, keep emojis/featured/pinned flags on the right new ones. Mega menu, sidebar, mobile drawer, and breadcrumbs all read from this file → all update automatically.

### 2. Rewrite `supabase/functions/_shared/editorialCategories.json`
Map each new editorial top-level → list of Woo slugs that should roll up into it (new + legacy). This is what powers PLP queries on `/shop/balloons`, `/shop/birthday-balloons`, etc. Including legacy slugs here means **a product still tagged with the old slug for a few hours during your sync still appears under the right new section.**

### 3. Add `src/config/categoryRedirects.ts` + handler in `src/pages/Shop.tsx`
A simple slug map:
```ts
{
  "birthdays": "birthday-balloons",
  "mylar": "foil-mylar-balloons",
  "bouquets": "balloon-bouquets",          // top-level only
  "graduation": "graduation-balloons",
  "highschool": "high-school-graduation-balloons",
  "generic-graduation": "general-graduation-balloons",
  "seasonal": "seasonal-holiday",
  "themes-occasions": "occasions",
  "shapes": "balloon-shapes",
  "ribbon": "balloon-ribbon",
  "tassels": "balloon-tassels",
  "pump-inflators": "balloon-pumps-inflators",
  "curtains": "party-curtains",
  "puff-ball": "puff-balls",
  "tmnt": "ninja-turtle-balloons",
  "coco-melon": "cocomelon-balloons",
  ...full map covering every slug your doc renames
}
```
On `/shop/<old>/<...>`, Shop.tsx detects the old slug → 301-equivalent client redirect to the new URL. Old Google/print links keep working.

### 4. Update hidden-slug list (`src/lib/woo/storefrontCategories.ts`)
Hide remaining bouquet-internal slugs + any zero-product legacy slugs you don't want surfacing in chips/filters.

### 5. Update `src/config/categoryFilterRules.ts`
Add facet allowlists for the new roots/leaves:
- `birthday-balloons` → `character_name`, `age_group`, `color_family`, `size_group`, `price`
- `graduation-balloons` → `tags_norm` (school), `color_family`, `size_group`, `price`
- `latex-balloons` → `color_family`, `size_norm`, `price`
- `foil-mylar-balloons` → `size_group`, `theme`, `character_name`, `price`
- `balloon-bouquets` → `occasion`, `theme`, `color_family`, `price`
- `seasonal-holiday` → `holiday`, `product_type_norm`, `color_family`, `price`
- `costumes` → `audience_gender`, `age_group`, `theme`, `size_norm`, `price`

### 6. Update `editorialCategories.json` keys
Add new top-level keys: `balloon-bouquets`, `birthday-balloons`, `graduation-balloons`, `seasonal-holiday`, plus rename `birthdays`→`birthday-balloons`. Legacy key `birthdays` stays as an alias for one release so nothing breaks mid-sync.

### 7. School filter wiring (NEW)
Schools become tags on graduation products, surfaced as a `School` filter on `/shop/graduation-balloons`. I'll add a `school` facet to `category-facets` edge function + corresponding chip in `DynamicFilterSidebar`. You tag products in Woo with `fsu`, `ucf`, `armwood`, etc.

### 8. Character filter wiring (NEW)
Same pattern — characters become a `Character` filter on `/shop/birthday-balloons`. The `character_name` facet already exists in the DB; I'll just turn it on for that root and seed the values from the existing `birthdayCharacterKeywords.ts`.

### 9. Age Milestone filter
Surface `age_group` (already on the products table) as a chip filter for `/shop/birthday-balloons`. Maps to "16th Birthday", "21st Birthday", etc.

### 10. Product slug redirects
Same pattern as category redirects. I'll add a `legacy_slugs text[]` column on `products` (migration). When you rename in Woo, the sync will populate it from the old slug. On `/product/:slug`, if no product matches, query `legacy_slugs @> ARRAY[slug]` and redirect.

---

## Migration order (when you're ready to execute)

```text
1. Me: ship all storefront code (catalog rewrite + redirects + filter wiring + DB column).
   At this point the storefront still works with current Woo data because legacy slugs
   stay in editorialCategories.json as aliases.

2. You (Woo): rename top-level categories per the doc. Keep old slugs as Yoast/Woo
   redirects on the WP side too (belt-and-suspenders).

3. You (Woo): merge/move sub-categories. Reassign products from removed sub-cats to
   their new parent + add the relevant tags (character / school / age milestone).

4. You (Woo): bulk-rename product titles using the formula. Let Woo regenerate slugs.

5. You: run a full sync from /admin/audit. Sync writes new category_slugs +
   captures old slugs into legacy_slugs.

6. We: spot-check menu, a few PDPs, a handful of old URLs in the wild.

7. Me: prune legacy slug aliases from editorialCategories.json + redirect map
   after ~30 days (keep redirects forever, drop the editorial alias once data is clean).
```

If something looks off after a sync, **nothing is destructive** — the redirect map and legacy aliases mean we can roll forward without breaking links.

---

## Things I want to confirm before I start writing code

1. **"Balloon Bouquets" as a new TOP-LEVEL** is a structural change. Today bouquets is a child of Balloons. Confirming you want it broken out on the main nav. (Your doc says yes; just double-checking because it affects the bouquet-builder PDP URL too.)
2. **Bouquet builder PDP URL** — currently lives under `/shop/balloons/bouquets/...`. Should it move to `/shop/balloon-bouquets/custom-balloon-bouquets/...`? I'll add a redirect either way; just want to know the canonical destination.
3. **Schools as tags** — confirming you're OK losing the dedicated `/shop/.../fsu` URLs in exchange for a clean School filter. (You said you might keep them for local SEO; I can do *both* — make tag-driven filter primary AND keep a few high-value school landing pages like `fsu-graduation-balloons`. Tell me which schools deserve their own page, if any.)
4. **`Custom Printing`** has 0 products — keep the menu entry as a placeholder (links to a "coming soon" or service page), or hide for now?
5. **Decades** — your doc shows them as both a costume filter AND as theme-party-supplies categories (`1920s-party-supplies`, etc.). Pick one: filter-only, or keep small landing pages?

Answer those five and I'll lock the final list and start shipping the code in order: catalog → editorialCategories → redirects → filter wiring → DB migration → product slug redirects.
