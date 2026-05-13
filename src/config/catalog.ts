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
      c("latex", "Latex", { pinned: true, 
        children: leaves([
          ["5-inch", '5"'],
          ["11-inch", '11"'],
          ["17-inch", '17"'],
          ["24-inch", '24"'],
          ["36-inch", '36"'],
          ["260q", "260Q"],
        ]),
      }),
      c("mylar", "Mylar", { pinned: true, 
        children: leaves([
          ["standard", "Standard"],
          ["super-shape", "Super Shape"],
          ["jumbo", "Jumbo"],
          ["jumbo-plus", "Jumbo Plus"],
          ["number-balloons", "Number Balloons"],
          ["letter-balloons", "Letter Balloons"],
          ["airloonz-airwalker", "Airloonz / Airwalker"],
        ]),
      }),
      c("shapes", "Shapes", { pinned: true, 
        children: leaves([
          ["heart", "Heart"],
          ["round", "Round"],
          ["star", "Star"],
          ["orbz", "Orbz"],
          ["cubez", "Cubez"],
          ["diamondz", "Diamondz"],
        ]),
      }),
      c("bouquets", "Bouquets", { pinned: true }),
      c("birthday-balloons", "Birthday Balloons", { pinned: true }),
      c("balloon-accessories", "Balloon Accessories", { pinned: true, 
        children: leaves([
          ["balloon-kits", "Balloon Kits"],
          ["helium", "Helium"],
          ["hi-float", "Hi Float"],
          ["ribbon", "Ribbon"],
          ["pump-inflators", "Pumps & Inflators"],
          ["tassels", "Tassels"],
          ["specialty-balloons", "Specialty Balloons"],
        ]),
      }),
    ],
  }),

  c("birthdays", "Birthdays", {
    emoji: "🎂",
    featured: true,
    mode: "occasion",
    hint: "Bluey · Mario · Milestones",
    children: [
      c("milestone-birthday", "Milestone Birthdays", { pinned: true, 
        children: leaves([
          ["100th", "100th"],
          ["16th", "16th"],
          ["18th", "18th"],
          ["21st", "21st"],
          ["30th", "30th"],
          ["40th", "40th"],
          ["50th", "50th"],
          ["60th", "60th"],
          ["70th", "70th"],
          ["80th", "80th"],
          ["90th", "90th"],
        ]),
      }),
      ...[
        c("avengers", "Avengers"),
        c("baby-shark", "Baby Shark"),
        c("barbie", "Barbie", { pinned: true }),
        c("batman", "Batman"),
        c("bluey", "Bluey", { pinned: true }),
        c("building-blocks", "Building Blocks"),
        c("cars", "Cars"),
        c("cocomelon", "Cocomelon"),
        c("construction", "Construction"),
        c("disney-princess", "Disney Princess"),
        c("encanto", "Encanto", { pinned: true }),
        c("frozen", "Frozen", { pinned: true }),
        c("game-on", "Game On"),
        c("generic", "Generic"),
        c("harry-potter", "Harry Potter", { pinned: true }),
        c("hello-kitty", "Hello Kitty"),
        c("jurassic-world", "Jurassic World"),
        c("justice-league", "Justice League"),
        c("lilo-stitch", "Lilo & Stitch"),
        c("mario", "Mario", { pinned: true }),
        c("mermaid", "Mermaid"),
        c("mickey-mouse", "Mickey Mouse", { pinned: true }),
        c("minecraft", "Minecraft"),
        c("minnie-mouse", "Minnie Mouse"),
        c("minions", "Minions"),
        c("monster-truck", "Monster Truck"),
        c("paw-patrol", "Paw Patrol", { pinned: true }),
        c("pirate", "Pirate"),
        c("pokemon", "Pokemon"),
        c("roblox", "Roblox"),
        c("sesame-street", "Sesame Street"),
        c("shark", "Shark"),
        c("sonic", "Sonic"),
        c("spiderman", "Spiderman", { pinned: true }),
        c("spongebob", "SpongeBob"),
        c("star-wars", "Star Wars"),
        c("sweet-treat", "Sweet Treat"),
        c("tea-party", "Tea Party"),
        c("tmnt", "TMNT"),
        c("toy-story", "Toy Story"),
        c("trolls", "Trolls"),
        c("unicorn", "Unicorn"),
        c("winnie-the-pooh", "Winnie the Pooh"),
      ],
    ],
  }),

  c("costumes", "Costumes", {
    emoji: "🎭",
    featured: true,
    mode: "type",
    hint: "Halloween · Movie · Theme",
    children: [
      c("theme", "Theme Costumes", { pinned: true, 
        children: leaves([
          ["1920s", "1920s"],
          ["80s", "80s"],
          ["90s", "90s"],
          ["christmas", "Christmas"],
          ["disco", "Disco"],
          ["mardi-gras", "Mardi Gras"],
          ["masquerade", "Masquerade"],
          ["st-patricks-day", "St. Patrick's Day"],
          ["western", "Western"],
        ]),
      }),
      c("accessories", "Accessories", { pinned: true, 
        children: leaves([
          ["fx-makeup", "FX Makeup"],
          ["hats", "Hats"],
          ["makeup", "Makeup"],
          ["masks", "Masks"],
          ["weapons", "Weapons (prop)"],
          ["wigs", "Wigs"],
        ]),
      }),
      c("superheroes", "Superheroes", { pinned: true, 
        children: leaves([
          ["dc", "DC"],
          ["deluxe", "Deluxe"],
          ["marvel", "Marvel"],
        ]),
      }),
      c("horror-scary", "Horror & Scary", { pinned: true, 
        children: leaves([
          ["clowns", "Clowns"],
          ["demons", "Demons"],
          ["haunted-dolls", "Haunted Dolls"],
          ["movie-horror", "Movie Horror"],
          ["vampires", "Vampires"],
          ["zombies", "Zombies"],
        ]),
      }),
      c("beach-tropical", "Beach & Tropical", { pinned: true, 
        children: leaves([
          ["hawaiian-luau", "Hawaiian / Luau"],
          ["lifeguard", "Lifeguard"],
          ["pirates", "Pirates"],
        ]),
      }),
      c("funny", "Funny Costumes", { pinned: true, 
        children: leaves([
          ["food-drink", "Food & Drink"],
          ["inflatable", "Inflatable"],
          ["meme", "Meme Costumes"],
        ]),
      }),
      c("movie-tv", "Movie & TV Costumes", { pinned: true }),
    ],
  }),

  c("seasonal", "Seasonal", {
    emoji: "🍁",
    featured: true,
    mode: "occasion",
    hint: "Halloween · Christmas · Easter",
    children: [
        c("christmas", "Christmas", { pinned: true }),
        c("easter", "Easter", { pinned: true }),
        c("fall", "Fall", { pinned: true }),
        c("fathers-day", "Father's Day", { pinned: true }),
        c("halloween", "Halloween", { pinned: true }),
        c("hanukkah", "Hanukkah"),
        c("june-10th", "June 10th"),
        c("kwanzaa", "Kwanzaa"),
        c("mothers-day", "Mother's Day", { pinned: true }),
        c("new-years", "New Year's", { pinned: true }),
        c("st-patricks-day", "St. Patrick's Day", { pinned: true }),
        c("thanksgiving", "Thanksgiving", { pinned: true }),
        c("valentines-day", "Valentine's Day", { pinned: true }),
      ],
  }),

  c("party-supplies", "Party Supplies", {
    emoji: "🎉",
    featured: true,
    mode: "type",
    hint: "Favors · Candles · Tableware",
    children: [
        c("beads", "Beads"),
        c("buttons", "Buttons"),
        c("candles", "Candles", { pinned: true }),
        c("candy", "Candy", { pinned: true }),
        c("catering", "Catering"),
        c("curtains", "Curtains"),
        c("favor-bags", "Favor Bags", { pinned: true }),
        c("gift-bags", "Gift Bags", { pinned: true }),
        c("hair-spray", "Hair Spray"),
        c("paper-shred", "Paper Shred"),
        c("party-favors", "Party Favors", { pinned: true }),
        c("pinatas", "Piñatas", { pinned: true }),
        c("puff-ball", "Puff Ball"),
        c("sashes", "Sashes"),
        c("silly-string", "Silly String"),
        c("streamers", "Streamers", { pinned: true }),
        c("tiaras-crowns", "Tiaras / Crowns", { pinned: true }),
        c("tissue-paper", "Tissue Paper", { pinned: true }),
        c("wrapping-paper", "Wrapping Paper", { pinned: true }),
      ],
  }),

  c("themes-occasions", "Themes & Occasions", {
    emoji: "🥂",
    featured: true,
    mode: "occasion",
    hint: "Graduation · Bachelorette · Sports",
    children: [
      ...[
        c("baby-shower", "Baby Shower", { pinned: true }),
        c("bachelorette", "Bachelorette", { pinned: true }),
        c("baseball", "Baseball"),
        c("basketball", "Basketball"),
        c("breast-cancer", "Breast Cancer"),
        c("casino", "Casino", { pinned: true }),
      ],
      c("decades", "Decades", { pinned: true, 
        children: leaves([
          ["20s", "20s"],
          ["70s", "70s"],
          ["80s", "80s"],
          ["90s", "90s"],
        ]),
      }),
      ...[
        c("dr-seuss", "Dr. Seuss"),
        c("fiesta", "Fiesta", { pinned: true }),
        c("fishing", "Fishing"),
        c("football", "Football"),
        c("gasparilla", "Gasparilla"),
        c("golf", "Golf"),
      ],
      c("graduation", "Graduation", { pinned: true, 
        children: [
          c("graduation-balloons", "Balloons"),
          c("college", "College", {
            children: leaves([
              ["fsu", "FSU"],
              ["hcc", "HCC"],
              ["ucf", "UCF"],
              ["uf", "UF"],
              ["usf", "USF"],
              ["ut", "UT"],
            ]),
          }),
          c("generic-graduation", "Generic"),
          c("highschool", "High School", {
            children: leaves([
              ["armwood", "Armwood"],
              ["bell-creek-academy", "Bell Creek Academy"],
              ["bloomingdale", "Bloomingdale"],
              ["brandon", "Brandon"],
              ["durant", "Durant"],
              ["eastbay", "Eastbay"],
              ["newsome", "Newsome"],
              ["riverview", "Riverview"],
              ["spoto", "Spoto"],
              ["strawberry-crest", "Strawberry Crest"],
            ]),
          }),
        ],
      }),
      ...leaves([
        ["hawaiian", "Hawaiian"],
        ["hockey", "Hockey"],
        ["kentucky-derby", "Kentucky Derby"],
        ["mardi-gras", "Mardi Gras"],
      ]),
      c("military", "Military", { pinned: true, 
        children: leaves([
          ["airforce", "Air Force"],
          ["army", "Army"],
          ["coast-guard", "Coast Guard"],
          ["marines", "Marines"],
          ["navy", "Navy"],
        ]),
      }),
      ...[
        c("oktoberfest", "Oktoberfest"),
        c("patriotic", "Patriotic", { pinned: true }),
        c("pride", "Pride", { pinned: true }),
        c("retirement", "Retirement", { pinned: true }),
        c("rock-n-roll", "Rock n Roll"),
        c("soccer", "Soccer"),
        c("softball", "Softball"),
        c("welcome-home", "Welcome Home"),
      ],
    ],
  }),

  c("custom-printing", "Custom Printing", {
    emoji: "🖨️",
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

