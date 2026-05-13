/**
 * Single source of truth for the Party Planet category taxonomy.
 *
 * Surfaces:
 *  - Shop sidebar (CategorySidebar.tsx) — collapsible accordion.
 *  - Header mega menu (MegaMenu.tsx) — column layout per top-level.
 *  - Breadcrumbs + PLP intro (Shop.tsx) — looked up by slug path.
 *
 * When wiring live WooCommerce data, this can stay as the editorial
 * source of truth (recommended) or be hydrated from
 *   GET /wp-json/wc/v3/products/categories
 * by mapping each Woo term onto this shape.
 */

export type Category = {
  slug: string;
  name: string;
  /** Optional one-line hint shown in mega menu / hero tile. */
  hint?: string;
  /** Emoji used in mega-menu chips and mobile drawer. */
  emoji?: string;
  /** Marks a top-level as a hero rail tile on the Shop page. */
  featured?: boolean;
  /** Top-level only: which sidebar tab this category belongs to. */
  mode?: "type" | "occasion";
  /** Children only: pin to the curated mega-menu slot (~top 10 surface). */
  pinned?: boolean;
  children?: Category[];
};

export type AudienceFilter = { slug: string; name: string };

export type ColorFilter = {
  slug: string;
  name: string;
  hex: string;
};

/** Helper to keep the tree readable. */
const c = (
  slug: string,
  name: string,
  rest: Partial<Omit<Category, "slug" | "name">> = {},
): Category => ({ slug, name, ...rest });

const leaves = (pairs: [string, string][]): Category[] =>
  pairs.map(([slug, name]) => c(slug, name));

/* -------------------------------------------------------------------------- */
/*  CATALOG                                                                   */
/* -------------------------------------------------------------------------- */

export const CATALOG: Category[] = [
  c("balloons", "Balloons", {
    emoji: "🎈",
    featured: true,
    mode: "type",
    hint: "Latex · Mylar · Bouquets",
    children: [
      c("latex-balloons", "Latex Balloons", { pinned: true }),
      c("foil-mylar-balloons", "Foil/Mylar Balloons", { pinned: true }),
      c("number-balloons", "Number Balloons", { pinned: true }),
      c("letter-balloons", "Letter Balloons", { pinned: true }),
      c("balloon-shapes", "Balloon Shapes", { pinned: true }),
      c("specialty-balloons", "Specialty Balloons", { pinned: true }),
      c("balloon-accessories", "Balloon Accessories", {
        pinned: true,
        children: leaves([
          ["helium", "Helium"],
          ["hi-float", "Hi-Float"],
          ["balloon-ribbon", "Balloon Ribbon"],
          ["balloon-pumps-inflators", "Balloon Pumps & Inflators"],
          ["balloon-kits", "Balloon Kits"],
          ["balloon-tassels", "Balloon Tassels"],
          ["balloon-weights", "Balloon Weights"],
        ]),
      }),
    ],
  }),

  c("balloon-bouquets", "Balloon Bouquets", {
    emoji: "💐",
    featured: true,
    mode: "type",
    hint: "Birthday · Graduation · Custom",
    children: [
      c("birthday-balloon-bouquets", "Birthday Bouquets", { pinned: true }),
      c("graduation-balloon-bouquets", "Graduation Bouquets", { pinned: true }),
      c("latex-balloon-bouquets", "Latex Bouquets", { pinned: true }),
      c("foil-balloon-bouquets", "Foil Bouquets", { pinned: true }),
      c("premium-balloon-bouquets", "Premium Bouquets", { pinned: true }),
      c("custom-balloon-bouquets", "Custom Bouquet Builder", { pinned: true }),
    ],
  }),

  c("birthday", "Birthday", {
    emoji: "🎂",
    featured: true,
    mode: "occasion",
    hint: "Balloons · Tableware · Decor · Favors",
    children: [
      c("birthday-balloons", "Birthday Balloons", {
        pinned: true,
        children: [
          c("kids-birthday-balloons", "Kids Birthday"),
          c("adult-birthday-balloons", "Adult Birthday"),
          c("milestone-birthday-balloons", "Milestone Birthday"),
          c("character-birthday-balloons", "Character Birthday"),
        ],
      }),
      c("birthday-bouquets", "Birthday Bouquets", { pinned: true }),
      c("birthday-tableware", "Birthday Tableware", { pinned: true }),
      c("birthday-decor", "Birthday Decor", { pinned: true }),
      c("birthday-favors", "Birthday Favors", { pinned: true }),
      c("birthday-cake-toppers", "Cake Toppers", { pinned: true }),
    ],
  }),

  c("graduation", "Graduation", {
    emoji: "🎓",
    featured: true,
    mode: "occasion",
    hint: "Balloons · Tableware · Decor · Favors",
    children: [
      c("graduation-balloons", "Graduation Balloons", {
        pinned: true,
        children: [
          c("general-graduation-balloons", "General Graduation"),
          c("high-school-graduation-balloons", "High School"),
          c("college-graduation-balloons", "College", {
            children: leaves([
              ["fsu-graduation-balloons", "FSU"],
              ["ucf-graduation-balloons", "UCF"],
              ["usf-graduation-balloons", "USF"],
              ["uf-graduation-balloons", "UF"],
            ]),
          }),
          c("school-spirit", "School Spirit"),
        ],
      }),
      c("graduation-bouquets", "Graduation Bouquets", { pinned: true }),
      c("graduation-tableware", "Graduation Tableware", { pinned: true }),
      c("graduation-decor", "Graduation Decor", { pinned: true }),
      c("graduation-favors", "Graduation Favors", { pinned: true }),
      c("graduation-gifts", "Graduation Gifts", { pinned: true }),
    ],
  }),

  c("seasonal-holiday", "Seasonal & Holiday", {
    emoji: "🍁",
    featured: true,
    mode: "occasion",
    hint: "Halloween · Christmas · Valentine's",
    children: [
      c("halloween-party-supplies", "Halloween", { pinned: true }),
      c("christmas-party-supplies", "Christmas", { pinned: true }),
      c("new-years-party-supplies", "New Year's", { pinned: true }),
      c("valentines-day-balloons-gifts", "Valentine's Day", { pinned: true }),
      c("easter-party-supplies", "Easter", { pinned: true }),
      c("st-patricks-day-party-supplies", "St. Patrick's Day", { pinned: true }),
      c("thanksgiving-party-supplies", "Thanksgiving", { pinned: true }),
      c("mothers-day-balloons-gifts", "Mother's Day", { pinned: true }),
      c("fathers-day-balloons-gifts", "Father's Day", { pinned: true }),
      c("fall-party-supplies", "Fall"),
      c("hanukkah-party-supplies", "Hanukkah"),
      c("kwanzaa-party-supplies", "Kwanzaa"),
    ],
  }),

  c("party-supplies", "Party Supplies", {
    emoji: "🎉",
    featured: true,
    mode: "type",
    hint: "Candles · Favors · Tableware",
    children: [
      c("candles", "Candles", { pinned: true }),
      c("gift-bags", "Gift Bags", { pinned: true }),
      c("party-favors", "Party Favors", { pinned: true }),
      c("pinatas", "Piñatas", { pinned: true }),
      c("streamers", "Streamers", { pinned: true }),
      c("tiaras-crowns", "Tiaras & Crowns", { pinned: true }),
      c("tissue-paper", "Tissue Paper", { pinned: true }),
      c("wrapping-paper", "Wrapping Paper", { pinned: true }),
      c("favor-bags", "Favor Bags"),
      c("sashes", "Sashes"),
      c("beads", "Beads"),
      c("buttons", "Buttons"),
      c("party-curtains", "Party Curtains"),
      c("hair-spray", "Hair Spray"),
      c("paper-shred", "Paper Shred"),
      c("puff-balls", "Puff Balls"),
      c("silly-string", "Silly String"),
      c("catering-supplies", "Catering Supplies"),
    ],
  }),

  c("costumes", "Costumes", {
    emoji: "🎭",
    featured: true,
    mode: "type",
    hint: "Adults · Kids · Accessories",
    children: [
      c("mens-costumes", "Men's Costumes", { pinned: true }),
      c("womens-costumes", "Women's Costumes", { pinned: true }),
      c("kids-costumes", "Kids Costumes", { pinned: true }),
      c("costume-accessories", "Costume Accessories", { pinned: true }),
      c("horror-costumes", "Horror Costumes", { pinned: true }),
      c("funny-costumes", "Funny Costumes", { pinned: true }),
      c("superhero-costumes", "Superhero Costumes", { pinned: true }),
      c("movie-tv-costumes", "Movie & TV Costumes", { pinned: true }),
      c("theme-costumes", "Theme Costumes"),
      c("beach-tropical-costumes", "Beach & Tropical"),
    ],
  }),

  c("custom-printing", "Custom Printing", {
    emoji: "🖨️",
    featured: true,
    mode: "type",
    hint: "Personalized signs, banners & favors",
  }),
];

/* -------------------------------------------------------------------------- */
/*  COLOR FILTERS                                                             */
/* -------------------------------------------------------------------------- */

export const COLOR_FILTERS: ColorFilter[] = [
  { slug: "bermuda-blue", name: "Bermuda Blue", hex: "#5db7c4" },
  { slug: "black", name: "Black", hex: "#1a1a1a" },
  { slug: "burgundy", name: "Burgundy", hex: "#800020" },
  { slug: "candy-pink", name: "Candy Pink", hex: "#ff8fab" },
  { slug: "clear", name: "Clear", hex: "#f4f4f4" },
  { slug: "cobalt-blue", name: "Cobalt Blue", hex: "#0047ab" },
  { slug: "coral", name: "Coral", hex: "#ff7f50" },
  { slug: "gold", name: "Gold", hex: "#d4af37" },
  { slug: "green", name: "Green", hex: "#3fa34d" },
  { slug: "ivory", name: "Ivory", hex: "#f4ead5" },
  { slug: "lavender", name: "Lavender", hex: "#b497d6" },
  { slug: "lime", name: "Lime", hex: "#bfff00" },
  { slug: "magenta", name: "Magenta", hex: "#c71585" },
  { slug: "mint", name: "Mint", hex: "#aaf0c1" },
  { slug: "navy", name: "Navy", hex: "#1f2a44" },
  { slug: "orange", name: "Orange", hex: "#ff8c1a" },
  { slug: "pastel-blue", name: "Pastel Blue", hex: "#aec6e4" },
  { slug: "pink", name: "Pink", hex: "#f5a3c7" },
  { slug: "purple", name: "Purple", hex: "#7c3aed" },
  { slug: "red", name: "Red", hex: "#d62828" },
  { slug: "rose-gold", name: "Rose Gold", hex: "#b76e79" },
  { slug: "school-bus-yellow", name: "School Bus Yellow", hex: "#ffd800" },
  { slug: "silver", name: "Silver", hex: "#c0c0c0" },
  { slug: "teal", name: "Teal", hex: "#0aa3a3" },
  { slug: "white", name: "White", hex: "#ffffff" },
  { slug: "yellow", name: "Yellow", hex: "#ffd700" },
];

/* -------------------------------------------------------------------------- */
/*  HELPERS                                                                   */
/* -------------------------------------------------------------------------- */

export const FEATURED_CATEGORIES = CATALOG.filter((c) => c.featured);

export const TOP_LEVEL = CATALOG;

/** Walk a `slug/sub/leaf` path and return the matched chain (for breadcrumbs). */
export function findCategoryBySlugPath(parts: string[]): Category[] {
  const chain: Category[] = [];
  let pool: Category[] | undefined = CATALOG;
  for (const part of parts) {
    const match: Category | undefined = pool?.find((c) => c.slug === part);
    if (!match) return chain;
    chain.push(match);
    pool = match.children;
  }
  return chain;
}

/** Build the URL for a category given its slug chain. */
export function categoryHref(...slugs: string[]): string {
  return `/shop/${slugs.join("/")}`;
}

/** Flatten a category tree (used by Mega menu mobile drawer search). */
export function flattenCategories(nodes: Category[] = CATALOG, prefix: string[] = []): Array<{ chain: string[]; node: Category }> {
  const out: Array<{ chain: string[]; node: Category }> = [];
  for (const node of nodes) {
    const chain = [...prefix, node.slug];
    out.push({ chain, node });
    if (node.children) out.push(...flattenCategories(node.children, chain));
  }
  return out;
}

/* -------------------------------------------------------------------------- */
/*  AUDIENCE FILTERS (contextual to Costumes)                                 */
/* -------------------------------------------------------------------------- */

export const AUDIENCE_FILTERS: AudienceFilter[] = [
  { slug: "mens", name: "Men's" },
  { slug: "womens", name: "Women's" },
  { slug: "kids", name: "Kids" },
  { slug: "plus-size", name: "Plus Size" },
];

/* -------------------------------------------------------------------------- */
/*  MODE HELPERS                                                              */
/* -------------------------------------------------------------------------- */

export type CatalogMode = "type" | "occasion";

export function getCategoriesByMode(mode: CatalogMode): Category[] {
  return CATALOG.filter((c) => c.mode === mode);
}

/** Children that should appear in the curated mega menu surface. */
export function pinnedChildren(parent: Category): Category[] {
  return (parent.children ?? []).filter((c) => c.pinned);
}

/** True if a category path is inside Costumes (used to show the Audience filter). */
export function isCostumesPath(parts: string[]): boolean {
  return parts[0] === "costumes";
}

