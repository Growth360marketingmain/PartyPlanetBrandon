## WooCommerce Restructure — Step-by-Step

Goal: Make the WooCommerce category tree match the new storefront taxonomy in Lovable. Old slugs that you rename are already redirected on the site, so links won't break.

Recommended order: Backup → Build new tree → Reassign products → Rename old slugs (or delete) → Update product names/slugs → Verify sync.

---

### STEP 1 — Backup first (5 min)

1. WP Admin → **Tools → Export** → Export "All content" (XML).
2. WooCommerce → **Products → Export** → CSV with all columns. Keep this file.
3. (If you have UpdraftPlus / hosting backups) take a fresh full backup.

If anything goes wrong, you can roll back.

---

### STEP 2 — Create the new top-level categories

WP Admin → **Products → Categories**. Create these 8 parents (Parent = "None"):

| Name | Slug |
|---|---|
| Balloons | `balloons` |
| Balloon Bouquets | `balloon-bouquets` |
| Birthday Balloons | `birthday-balloons` |
| Graduation Balloons | `graduation-balloons` |
| Seasonal & Holiday | `seasonal-holiday` |
| Party Supplies | `party-supplies` |
| Costumes | `costumes` |
| Custom Printing | `custom-printing` |

If a slug already exists on a wrong-parented category, **edit it and set Parent = None** instead of creating a duplicate.

---

### STEP 3 — Create children under each parent

Create only the slugs below. Anything else can stay as a tag (see Step 6) or be deleted later.

**Under Balloons** (parent: `balloons`)
- Latex Balloons → `latex-balloons`
- Foil/Mylar Balloons → `foil-mylar-balloons`
- Number Balloons → `number-balloons`
- Letter Balloons → `letter-balloons`
- Balloon Shapes → `balloon-shapes`
- Specialty Balloons → `specialty-balloons`
- Balloon Accessories → `balloon-accessories`
  - Helium → `helium`
  - Hi-Float → `hi-float`
  - Balloon Ribbon → `balloon-ribbon`
  - Balloon Pumps & Inflators → `balloon-pumps-inflators`
  - Balloon Kits → `balloon-kits`
  - Balloon Tassels → `balloon-tassels`
  - Balloon Weights → `balloon-weights`

**Under Balloon Bouquets** (parent: `balloon-bouquets`)
- Birthday Bouquets → `birthday-balloon-bouquets`
- Graduation Bouquets → `graduation-balloon-bouquets`
- Latex Bouquets → `latex-balloon-bouquets`
- Foil Bouquets → `foil-balloon-bouquets`
- Premium Bouquets → `premium-balloon-bouquets`
- Custom Bouquet Builder → `custom-balloon-bouquets`

**Under Birthday Balloons** (parent: `birthday-balloons`)
- Kids Birthday → `kids-birthday-balloons`
- Adult Birthday → `adult-birthday-balloons`
- Milestone Birthday → `milestone-birthday-balloons`
- Character Birthday → `character-birthday-balloons`

**Under Graduation Balloons** (parent: `graduation-balloons`)
- General Graduation → `general-graduation-balloons`
- High School → `high-school-graduation-balloons`
- College → `college-graduation-balloons`
  - FSU → `fsu-graduation-balloons`
  - UCF → `ucf-graduation-balloons`
  - USF → `usf-graduation-balloons`
  - UF → `uf-graduation-balloons`
- School Spirit → `school-spirit`

**Under Seasonal & Holiday** (parent: `seasonal-holiday`)
- Halloween → `halloween-party-supplies`
- Christmas → `christmas-party-supplies`
- New Year's → `new-years-party-supplies`
- Valentine's Day → `valentines-day-balloons-gifts`
- Easter → `easter-party-supplies`
- St. Patrick's Day → `st-patricks-day-party-supplies`
- Thanksgiving → `thanksgiving-party-supplies`
- Mother's Day → `mothers-day-balloons-gifts`
- Father's Day → `fathers-day-balloons-gifts`
- Fall → `fall-party-supplies`
- Hanukkah → `hanukkah-party-supplies`
- Kwanzaa → `kwanzaa-party-supplies`

**Under Party Supplies** (parent: `party-supplies`)
- Candles, Gift Bags, Party Favors, Piñatas, Streamers, Tiaras & Crowns, Tissue Paper, Wrapping Paper, Favor Bags, Sashes, Beads, Buttons, Party Curtains, Hair Spray, Paper Shred, Puff Balls, Silly String, Catering Supplies
- (slugs: `candles`, `gift-bags`, `party-favors`, `pinatas`, `streamers`, `tiaras-crowns`, `tissue-paper`, `wrapping-paper`, `favor-bags`, `sashes`, `beads`, `buttons`, `party-curtains`, `hair-spray`, `paper-shred`, `puff-balls`, `silly-string`, `catering-supplies`)

**Under Costumes** (parent: `costumes`)
- Men's → `mens-costumes`
- Women's → `womens-costumes`
- Kids → `kids-costumes`
- Costume Accessories → `costume-accessories`
- Horror → `horror-costumes`
- Funny → `funny-costumes`
- Superhero → `superhero-costumes`
- Movie & TV → `movie-tv-costumes`
- Theme → `theme-costumes`
- Beach & Tropical → `beach-tropical-costumes`

**Custom Printing** has no children for now.

> Tip: if a category already exists with a similar name, **edit its slug** to match exactly — do NOT create a duplicate.

---

### STEP 4 — Reassign products to the new categories

Easiest way (bulk): WP Admin → **Products → All Products**.

For each old category (e.g. `latex`, `mylar`, `bouquets`, `birthdays`, `seasonal`, `themes-occasions`, `pirate`, `tmnt`, `coco-melon`, `game-on`, `sweet-treat`, `tea-party`, `shark`, `graduation`, `college`, `highschool`, `fsu`, `ucf`, `usf`, `uf`, `halloween`, `christmas`, `easter`, `fall`, `mothers-day`, `fathers-day`, `new-years`, `valentines-day`, `hanukkah`, `kwanzaa`, `thanksgiving`, `st-patricks-day`, `theme`, `funny`, `horror-scary`, `movie-tv`, `superheroes`, `beach-tropical`, `weapons`, `wigs`, `hats`, `masks`, `makeup`, etc.):

1. Filter products by that old category (dropdown above the list).
2. Select all on screen → "Select all X products".
3. Bulk actions → **Edit** → Apply.
4. Under "Categories", **add** the new category. (Don't remove the old one yet — wait until Step 5 confirms move.)
5. Update.

Repeat for each old → new mapping listed in the redirect table at the bottom of this plan.

For character birthday balloons specifically: every old character category (Sonic, Avengers, Bluey, Mario, Spiderman, Pokemon, etc.) should get the parent **Character Birthday** (`character-birthday-balloons`) added. The character itself can stay as a tag (see Step 6).

---

### STEP 5 — Clean up old categories

After products are reassigned:

Option A (safe): Re-parent the old category under the new parent (so it becomes a sub-sub) — keeps URLs valid in WP, redirects on site handle the rest.

Option B (recommended for clean tree): **Delete** the old category in WP. Lovable already redirects the old slug to the new one in the storefront, so site visitors still land in the right place. Yoast/RankMath will keep the WP-side 301 if you have it enabled.

Either way, do NOT delete a category until you confirm every product in it now also belongs to a new category.

---

### STEP 6 — Move structural attributes to tags (so they become filters, not categories)

These should NOT be categories anymore. Convert to tags:

- **Sizes**: 5-inch, 11-inch, 12-inch, 17-inch, 18-inch, 24-inch, 36-inch, 260q, Standard, Super Shape, Jumbo, Jumbo Plus, Deluxe
- **Shapes**: Heart, Round, Star, Orbz, Cubez, Diamondz (these stay as products under `balloon-shapes`, but the *specific shape* becomes a tag)
- **Characters**: Sonic, Mario, Bluey, Spiderman, Pokemon, etc. — tag with the character name
- **Schools (non-Big-4)**: Armwood, Bloomingdale, Brandon, Durant, Eastbay, Newsome, Riverview, Spoto, Strawberry Crest, HCC, UT — tag with school name
- **Decades**: 1920s, 70s, 80s, 90s, Disco, Mardi Gras, Masquerade, Western
- **Audience**: Mens, Womens, Kids, Plus Size (for costumes)

How: Open a product → in the **Product tags** box on the right, type the tag → publish. Bulk edit also has a "Tags: Add" field.

The storefront uses these tags as filter facets automatically.

---

### STEP 7 — Rename product titles & slugs (SEO pass)

For each product:

1. Edit the product.
2. Update **Product name** to a clean shopper-friendly title, e.g.
   - `18in Mickey Mouse Foil Balloon` → **Mickey Mouse 18" Foil Balloon**
   - `Bal-grad-fsu-jumbo` → **FSU Jumbo Graduation Balloon**
3. Click the **Permalink → Edit** under the title and let WP regenerate the slug (or type a clean one like `mickey-mouse-18-inch-foil-balloon`).
4. Update.

> Yoast/RankMath will create a 301 from the old slug automatically if redirect manager is on. If not, install **Redirection** plugin first.

If you have hundreds of products, do it in waves by category — start with Balloons, then Birthday, then Costumes, etc.

---

### STEP 8 — Re-sync to Lovable

After WooCommerce is updated:

1. Go to your Lovable Admin → **Audit / Sync**.
2. Run **Sync products** (categories will refresh automatically).
3. Spot-check 5–10 product pages on the storefront — confirm they appear in the right new category and old URLs redirect.

---

### Old → New slug mapping (use as reassignment cheat sheet)

| Old slug | New slug |
|---|---|
| birthdays | birthday-balloons |
| seasonal | seasonal-holiday |
| themes-occasions | graduation-balloons |
| latex | latex-balloons |
| mylar | foil-mylar-balloons |
| shapes | balloon-shapes |
| bouquets | balloon-bouquets |
| ribbon | balloon-ribbon |
| tassels | balloon-tassels |
| pump-inflators | balloon-pumps-inflators |
| airloonz-airwalker, super-shape, jumbo, jumbo-plus, standard | foil-mylar-balloons (+ tag the size) |
| 5/11/17/24/36-inch, 260q | latex-balloons (+ tag the size) |
| heart, round, star, orbz, cubez, diamondz | balloon-shapes (+ tag the shape) |
| milestone-birthday | milestone-birthday-balloons |
| generic | birthday-balloons |
| tmnt, coco-melon, cocomelon, game-on, sweet-treat, tea-party, pirate, shark | character-birthday-balloons (+ character tag) |
| graduation | graduation-balloons |
| generic-graduation | general-graduation-balloons |
| college | college-graduation-balloons |
| highschool | high-school-graduation-balloons |
| fsu / ucf / usf / uf | fsu/ucf/usf/uf-graduation-balloons |
| ut, hcc, armwood, bloomingdale, brandon, durant, eastbay, newsome, riverview, spoto, strawberry-crest | high-school-graduation-balloons or college-graduation-balloons (+ school tag) |
| halloween | halloween-party-supplies |
| christmas, christmas-seasonal | christmas-party-supplies |
| easter | easter-party-supplies |
| fall | fall-party-supplies |
| fathers-day | fathers-day-balloons-gifts |
| mothers-day | mothers-day-balloons-gifts |
| new-years | new-years-party-supplies |
| valentines-day | valentines-day-balloons-gifts |
| thanksgiving | thanksgiving-party-supplies |
| hanukkah | hanukkah-party-supplies |
| kwanzaa | kwanzaa-party-supplies |
| st-patricks-day, st-patricks-day-seasonal | st-patricks-day-party-supplies |
| curtains | party-curtains |
| puff-ball | puff-balls |
| catering | catering-supplies |
| theme | theme-costumes |
| horror-scary, scary-horror | horror-costumes |
| funny, funny-meme | funny-costumes |
| movie-tv, movie-tv-inspired | movie-tv-costumes |
| superheroes | superhero-costumes |
| beach-tropical | beach-tropical-costumes |
| occupations, villains, fantasy-fairy-angel-witch, pirates-medieval, plus-size | costumes (+ tag) |
| weapons, weapons-prop, wigs, hats, masks, makeup, fx-makeup | costume-accessories |
| 1920s, 70s, 80s, 90s, disco, mardi-gras, masquerade, western | tag only (delete category) |

---

### Notes

- **Don't worry about breaking the storefront.** The redirect map already covers every old slug above. The site keeps working even mid-migration.
- **Yoast/RankMath redirects**: if installed, slug renames in WooCommerce auto-create 301s on the WP side too — preserves your Google rankings.
- **One step at a time** is fine. You can do Balloons today, Costumes next week. The site stays consistent.
- I'll handle the Custom Printing landing page, FSU/UCF/USF/UF dedicated pages, and `legacy_slugs` DB column on the Lovable side after you finish (or in parallel).