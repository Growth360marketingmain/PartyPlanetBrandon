// Maps editorial (front-end) categories to one or more WooCommerce category
// slugs that should roll up into them. Adding a new Woo subcategory to a
// section is a one-line change here.
//
// Keep the list of editorial slugs aligned with src/config/catalog.ts.

export type EditorialSlug =
  | "balloons"
  | "birthdays"
  | "costumes"
  | "seasonal"
  | "party-supplies"
  | "themes-occasions"
  | "custom-printing";

export const EDITORIAL_TO_WOO: Record<EditorialSlug, string[]> = {
  balloons: [
    "balloons",
    "balloon-accessories",
    "balloon-kits",
    "balloon-numbers-toppers",
    "balloon-shapes-bouquet",
    "balloon-weights",
    "balloon-weights-bouquet",
    "birthday-balloons",
    "bouquets",
    "graduation-balloons",
    "airloonz-airwalker",
    "5-inch",
    "11-inch",
    "17-inch",
    "24-inch",
    "36-inch",
    "260q",
    "deluxe",
    "latex",
    "mylar",
    "shapes",
    "heart",
    "jumbo-plus",
  ],
  birthdays: [
    "birthdays",
    "sonic",
    "avengers",
    "baby-shark",
    "barbie",
    "batman",
    "bluey",
    "building-blocks",
    "cars",
    "coco-melon",
    "construction",
    "disney-princess",
    "encanto",
    "dr-seuss",
    "cartoon-characters",
    "dc",
    "babies",
    "boys",
    "16th",
    "18th",
    "21st",
    "30th",
    "40th",
    "50th",
    "60th",
    "70th",
    "80th",
    "90th",
    "100th",
  ],
  costumes: [
    "costumes",
    "accessories",
    "beach-tropical-costumes",
    "fantasy-fairy-angel-witch",
    "clowns",
    "animals",
    "demons",
    "army",
    "airforce",
    "coast-guard",
  ],
  seasonal: [
    "christmas",
    "christmas-seasonal",
    "easter",
    "fall",
    "fathers-day",
    "fiesta",
    "breast-cancer",
  ],
  "party-supplies": [
    "candles",
    "candy",
    "favor-bags",
    "beads",
    "buttons",
    "curtains",
    "catering",
    "wrapping-paper",
    "gift-wrap",
    "plates",
    "napkins",
    "cups",
    "tableware",
  ],
  "themes-occasions": [
    "baby-shower",
    "bachelorette",
    "retirement",
    "graduation",
    "anniversary",
    "gender-reveal",
    "casino",
    "college",
    "disco",
    "decades",
    "1920s",
    "20s",
    "70s",
    "80s",
    "80s-decades",
    "90s",
    "90s-decades",
    "baseball",
    "basketball",
    "fishing",
  ],
  "custom-printing": ["custom-printing"],
};

// Keyword fallback rules — applied ONLY to products that come back without
// any matching Woo category (i.e. Uncategorized). Conservative on purpose;
// we'd rather under-classify than mislabel.
export const KEYWORD_RULES: Array<{ editorial: EditorialSlug; patterns: RegExp[] }> = [
  {
    editorial: "balloons",
    patterns: [/\bballoon/i, /\bmylar\b/i, /\blatex\b/i, /\bfoil\b/i, /\bhelium\b/i, /\bbouquet/i],
  },
  {
    editorial: "costumes",
    patterns: [/\bcostume/i, /\bwig\b/i, /\bmask\b/i, /\bcape\b/i],
  },
  {
    editorial: "seasonal",
    patterns: [
      /\bhalloween/i,
      /\bchristmas\b/i,
      /\bxmas\b/i,
      /\beaster\b/i,
      /\bvalentine/i,
      /\b4th of july\b/i,
      /\bthanksgiving\b/i,
      /\bpumpkin\b/i,
      /\bsanta\b/i,
    ],
  },
  {
    editorial: "birthdays",
    patterns: [/\bbirthday/i, /\bcake topper\b/i, /\bnumber candle/i],
  },
  {
    editorial: "party-supplies",
    patterns: [
      /\bplate(s)?\b/i,
      /\bnapkin/i,
      /\bcup(s)?\b/i,
      /\btableware/i,
      /\bfavor/i,
      /\bcandle/i,
      /\bcandy/i,
      /\bgift bag/i,
      /\bstreamer/i,
      /\bconfetti/i,
    ],
  },
  {
    editorial: "themes-occasions",
    patterns: [
      /\bbaby shower/i,
      /\bbachelorette/i,
      /\bgraduation/i,
      /\bgender reveal/i,
      /\bretirement/i,
      /\banniversary/i,
      /\bcasino\b/i,
    ],
  },
];

/** Resolve an editorial slug to its Woo alias list. */
export function resolveEditorialAliases(slug: string): string[] {
  return EDITORIAL_TO_WOO[slug as EditorialSlug] ?? [];
}

/** Classify a single product (by name + short description) using the fallback rules. */
export function classifyByKeywords(haystack: string): EditorialSlug | null {
  for (const { editorial, patterns } of KEYWORD_RULES) {
    if (patterns.some((re) => re.test(haystack))) return editorial;
  }
  return null;
}