/**
 * Maps legacy category slugs (any segment) -> the new slug they should
 * redirect to. Handled at the top of `src/pages/Shop.tsx`: any old slug in
 * the path is rewritten and the user is redirected to the new URL.
 *
 * Keep this list in sync with WooCommerce category renames. NEVER prune —
 * old SEO links and any saved bookmarks rely on these mappings forever.
 */

/**
 * Renames that ONLY apply to the first URL segment (the top-level hub).
 * Used so child slugs that share a name with an old hub (e.g.
 * `/shop/birthday/birthday-balloons`) don't get incorrectly rewritten.
 */
export const TOP_LEVEL_SLUG_REDIRECTS: Record<string, string> = {
  // Legacy top-level hub renames -> new canonical hub.
  birthday: "birthdays",
  "birthday-balloons": "birthdays",
  "graduation-balloons": "graduation",
  "seasonal-holiday": "seasonal",
  "holidays-seasonal": "seasonal",
  holidays: "seasonal",
  "custom-printing": "party-supplies",
  "party-rental": "party-rentals",
  rentals: "party-rentals",
  clearance: "sale",
  "on-sale": "sale",
};

export const CATEGORY_SLUG_REDIRECTS: Record<string, string> = {
  // ---- Balloons ----
  latex: "latex-balloons",
  mylar: "mylar-balloons",
  "foil-mylar-balloons": "mylar-balloons",
  shapes: "shaped-balloons",
  "balloon-shapes": "shaped-balloons",
  bouquets: "balloon-bouquets",
  ribbon: "balloon-ribbon",
  tassels: "balloon-tassels",
  "pump-inflators": "balloon-pumps",
  "balloon-pumps-inflators": "balloon-pumps",
  helium: "balloon-helium",
  "hi-float": "balloon-hi-float",
  "airloonz-airwalker": "mylar-airloonz-airwalkers",
  "super-shape": "mylar-super-shape",
  jumbo: "mylar-jumbo",
  "jumbo-plus": "mylar-jumbo-plus",
  standard: "mylar-standard",
  "number-balloons": "mylar-numbers",
  "letter-balloons": "mylar-letters",
  "5-inch": "latex-5-inch",
  "11-inch": "latex-11-inch",
  "12-inch": "latex-11-inch",
  "17-inch": "latex-17-inch",
  "18-inch": "latex-17-inch",
  "24-inch": "latex-24-inch",
  "36-inch": "latex-36-inch",
  "260q": "latex-260q",
  heart: "shape-heart",
  round: "shape-round",
  star: "shape-star",
  orbz: "shape-orbz",
  cubez: "shape-cubez",
  diamondz: "shape-diamondz",

  // ---- Birthday (deep slugs / characters) ----
  "milestone-birthday-balloons": "milestone-birthday",
  "kids-birthday-balloons": "kids-birthday",
  "adult-birthday-balloons": "adult-birthday",
  "character-birthday-balloons": "character-birthday",
  generic: "general-birthday",
  // Character renames
  tmnt: "ninja-turtles",
  "ninja-turtle-balloons": "ninja-turtles",
  "coco-melon": "cocomelon",
  "cocomelon-balloons": "cocomelon",
  "game-on": "gaming",
  "gaming-balloons": "gaming",
  "pirate-balloons": "pirate",
  "shark-balloons": "shark",
  "sweet-treat-balloons": "sweet-treat",
  "tea-party-balloons": "tea-party",

  // ---- Graduation (deep slugs) ----
  "generic-graduation": "general-graduation",
  "general-graduation-balloons": "general-graduation",
  "high-school-graduation-balloons": "high-school-graduation",
  "college-graduation-balloons": "college-graduation",
  college: "college-graduation",
  highschool: "high-school-graduation",
  fsu: "fsu-graduation",
  ucf: "ucf-graduation",
  usf: "usf-graduation",
  uf: "uf-graduation",
  ut: "ut-graduation",
  hcc: "hcc-graduation",
  "fsu-graduation-balloons": "fsu-graduation",
  "ucf-graduation-balloons": "ucf-graduation",
  "usf-graduation-balloons": "usf-graduation",
  "uf-graduation-balloons": "uf-graduation",
  // High schools
  armwood: "armwood-graduation",
  "armwood-graduation-balloons": "armwood-graduation",
  "bell-creek-academy": "bell-creek-academy-graduation",
  bloomingdale: "bloomingdale-graduation",
  "bloomingdale-graduation-balloons": "bloomingdale-graduation",
  brandon: "brandon-graduation",
  durant: "durant-graduation",
  "durant-graduation-balloons": "durant-graduation",
  eastbay: "east-bay-graduation",
  "east-bay-high-school": "east-bay-graduation",
  "east-bay-graduation-balloons": "east-bay-graduation",
  newsome: "newsome-graduation",
  "newsome-graduation-balloons": "newsome-graduation",
  riverview: "riverview-graduation",
  "riverview-graduation-balloons": "riverview-graduation",
  spoto: "spoto-graduation",
  "spoto-graduation-balloons": "spoto-graduation",
  "strawberry-crest": "strawberry-crest-graduation",
  "strawberry-crest-graduation-balloons": "strawberry-crest-graduation",

  // ---- Seasonal & Holiday (slugs lose -party-supplies / -balloons-gifts suffixes) ----
  "halloween-party-supplies": "halloween",
  "christmas-party-supplies": "christmas",
  "christmas-seasonal": "christmas",
  "easter-party-supplies": "easter",
  "fall-party-supplies": "fall",
  "fathers-day-balloons-gifts": "fathers-day",
  "mothers-day-balloons-gifts": "mothers-day",
  "new-years-party-supplies": "new-years",
  "valentines-day-balloons-gifts": "valentines-day",
  "thanksgiving-party-supplies": "thanksgiving",
  "hanukkah-party-supplies": "hanukkah",
  "kwanzaa-party-supplies": "kwanzaa",
  "st-patricks-day-party-supplies": "st-patricks-day",
  "st-patricks-day-seasonal": "st-patricks-day",

  // ---- Party Supplies ----
  curtains: "party-curtains",
  "puff-ball": "puff-balls",
  catering: "catering-supplies",
  "shop-by-color": "tableware",
  // Color slugs no longer route to a category — they become filters.
  // (We rewrite to /tableware so the user lands on a sensible page; the
  // color filter chip can be applied client-side.)
  black: "tableware",
  red: "tableware",
  white: "tableware",
  gold: "tableware",
  silver: "tableware",
  pink: "tableware",
  blue: "tableware",
  green: "tableware",
  purple: "tableware",
  orange: "tableware",
  yellow: "tableware",

  // ---- Costumes ----
  theme: "theme-costumes",
  "horror-scary": "horror-costumes",
  "scary-horror": "horror-costumes",
  funny: "funny-costumes",
  "funny-meme": "funny-costumes",
  "movie-tv": "movie-tv-costumes",
  "movie-tv-inspired": "movie-tv-costumes",
  superheroes: "superhero-costumes",
  "superheroes-costumes": "superhero-costumes",
  "beach-tropical": "beach-tropical-costumes",
  occupations: "costumes",
  villains: "costumes",
  "fantasy-fairy-angel-witch": "costumes",
  "pirates-medieval": "pirate-medieval-costumes",
  "plus-size": "costumes",
  weapons: "costume-props",
  "weapons-prop": "costume-props",
  "prop-weapons": "costume-props",
  wigs: "wigs",
  hats: "hats",
  masks: "masks",
  makeup: "makeup",
  "fx-makeup": "fx-makeup",
  accessories: "costume-accessories",

  // ---- Themes & Occasions (decades / sports / military) ----
  "20s": "1920s",
  "70s": "1970s",
  "80s": "1980s",
  "90s": "1990s",
  "80s-decades": "1980s",
  "90s-decades": "1990s",
  airforce: "air-force",
  "navy-military": "navy",

  // ---- Naming fixes ----
  "june-10th": "juneteenth",
  "june-10": "juneteenth",
};

/**
 * Rewrite a `/shop/<a>/<b>/...` path by replacing each segment that has a
 * mapping. Returns null when nothing changed.
 */
export function rewriteCategoryPath(segments: string[]): string[] | null {
  // Live WooCommerce taxonomy is now the source of truth — the storefront
  // reads slugs directly from `public.woo_categories`, so legacy slug
  // rewrites are disabled. Keeping the maps above as a reference only.
  void TOP_LEVEL_SLUG_REDIRECTS;
  void CATEGORY_SLUG_REDIRECTS;
  void segments;
  return null;
}
