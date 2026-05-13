/**
 * Maps legacy category slugs (any segment) -> the new slug they should
 * redirect to. Handled at the top of `src/pages/Shop.tsx`: any old slug in
 * the path is rewritten and the user is redirected to the new URL.
 *
 * Keep this list in sync with WooCommerce category renames. Removing an
 * entry breaks old SEO links — only prune after Yoast/WP redirects have been
 * verified for at least 30 days.
 */
/**
 * Renames that ONLY apply to the first URL segment (the top-level hub).
 * Used so child slugs that share a name with an old hub (e.g.
 * `/shop/birthday/birthday-balloons`) don't get incorrectly rewritten.
 */
export const TOP_LEVEL_SLUG_REDIRECTS: Record<string, string> = {
  birthdays: "birthday",
  "birthday-balloons": "birthday",
  "graduation-balloons": "graduation",
  "themes-occasions": "graduation",
  seasonal: "seasonal-holiday",
};

export const CATEGORY_SLUG_REDIRECTS: Record<string, string> = {
  // (Top-level hub renames live in TOP_LEVEL_SLUG_REDIRECTS above.)

  // Balloons subcategories
  latex: "latex-balloons",
  mylar: "foil-mylar-balloons",
  shapes: "balloon-shapes",
  bouquets: "balloon-bouquets",
  ribbon: "balloon-ribbon",
  tassels: "balloon-tassels",
  "pump-inflators": "balloon-pumps-inflators",
  "airloonz-airwalker": "foil-mylar-balloons",
  "super-shape": "foil-mylar-balloons",
  jumbo: "foil-mylar-balloons",
  "jumbo-plus": "foil-mylar-balloons",
  standard: "foil-mylar-balloons",
  "5-inch": "latex-balloons",
  "11-inch": "latex-balloons",
  "17-inch": "latex-balloons",
  "24-inch": "latex-balloons",
  "36-inch": "latex-balloons",
  "260q": "latex-balloons",
  heart: "balloon-shapes",
  round: "balloon-shapes",
  star: "balloon-shapes",
  orbz: "balloon-shapes",
  cubez: "balloon-shapes",
  diamondz: "balloon-shapes",

  // Birthdays (deep slugs)
  "milestone-birthday": "milestone-birthday-balloons",
  generic: "birthday-balloons",
  tmnt: "character-birthday-balloons",
  "coco-melon": "character-birthday-balloons",
  cocomelon: "character-birthday-balloons",
  "game-on": "character-birthday-balloons",
  "sweet-treat": "character-birthday-balloons",
  "tea-party": "character-birthday-balloons",
  pirate: "character-birthday-balloons",
  shark: "character-birthday-balloons",

  // Graduation (deep slugs)
  "generic-graduation": "general-graduation-balloons",
  college: "college-graduation-balloons",
  highschool: "high-school-graduation-balloons",
  fsu: "fsu-graduation-balloons",
  ucf: "ucf-graduation-balloons",
  usf: "usf-graduation-balloons",
  uf: "uf-graduation-balloons",

  // Seasonal
  halloween: "halloween-party-supplies",
  christmas: "christmas-party-supplies",
  "christmas-seasonal": "christmas-party-supplies",
  easter: "easter-party-supplies",
  fall: "fall-party-supplies",
  "fathers-day": "fathers-day-balloons-gifts",
  "mothers-day": "mothers-day-balloons-gifts",
  "new-years": "new-years-party-supplies",
  "valentines-day": "valentines-day-balloons-gifts",
  thanksgiving: "thanksgiving-party-supplies",
  hanukkah: "hanukkah-party-supplies",
  kwanzaa: "kwanzaa-party-supplies",
  "st-patricks-day": "st-patricks-day-party-supplies",
  "st-patricks-day-seasonal": "st-patricks-day-party-supplies",

  // Party supplies
  curtains: "party-curtains",
  "puff-ball": "puff-balls",
  catering: "catering-supplies",

  // Costumes
  theme: "theme-costumes",
  "horror-scary": "horror-costumes",
  "scary-horror": "horror-costumes",
  funny: "funny-costumes",
  "funny-meme": "funny-costumes",
  "movie-tv": "movie-tv-costumes",
  "movie-tv-inspired": "movie-tv-costumes",
  superheroes: "superhero-costumes",
  "beach-tropical": "beach-tropical-costumes",
  occupations: "costumes",
  villains: "costumes",
  "fantasy-fairy-angel-witch": "costumes",
  "pirates-medieval": "costumes",
  "plus-size": "costumes",
  weapons: "costume-accessories",
  "weapons-prop": "costume-accessories",
  wigs: "costume-accessories",
  hats: "costume-accessories",
  masks: "costume-accessories",
  makeup: "costume-accessories",
  "fx-makeup": "costume-accessories",
};

/**
 * Rewrite a `/shop/<a>/<b>/...` path by replacing each segment that has a
 * mapping. Returns null when nothing changed.
 */
export function rewriteCategoryPath(segments: string[]): string[] | null {
  let changed = false;
  const out = segments.map((seg, i) => {
    // First segment = top-level hub. Apply hub-only renames here first so they
    // never accidentally rewrite a child slug that shares the same name.
    if (i === 0) {
      const top = TOP_LEVEL_SLUG_REDIRECTS[seg];
      if (top && top !== seg) {
        changed = true;
        return top;
      }
    }
    const next = CATEGORY_SLUG_REDIRECTS[seg];
    if (next && next !== seg) {
      changed = true;
      return next;
    }
    return seg;
  });
  return changed ? out : null;
}