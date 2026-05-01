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
      c("latex", "Latex", {
        children: leaves([
          ["5-inch", '5"'],
          ["11-inch", '11"'],
          ["17-inch", '17"'],
          ["24-inch", '24"'],
          ["36-inch", '36"'],
          ["260q", "260Q"],
        ]),
      }),
      c("mylar", "Mylar", {
        children: leaves([
          ["standard", "Standard"],
          ["super-shape", "Super Shape"],
          ["jumbo", "Jumbo"],
          ["jumbo-plus", "Jumbo Plus"],
          ["number-balloons", "Number Balloons"],
          ["letter-balloons", "Letter Balloons"],
          ["airloonz", "Airloonz / Airwalker"],
        ]),
      }),
      c("shapes", "Shapes", {
        children: leaves([
          ["heart", "Heart"],
          ["round", "Round"],
          ["star", "Star"],
        ]),
      }),
      c("bouquets", "Bouquets"),
      c("birthday-balloons", "Birthday Balloons"),
      c("balloon-accessories", "Balloon Accessories", {
        children: leaves([
          ["balloon-kits", "Balloon Kits"],
          ["helium", "Helium"],
          ["hi-float", "Hi Float"],
          ["ribbon", "Ribbon"],
          ["pumps", "Pumps & Inflators"],
          ["balloon-weights", "Balloon Weights"],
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
      c("milestone", "Milestone Birthdays", {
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
      ...leaves([
        ["avengers", "Avengers"],
        ["baby-shark", "Baby Shark"],
        ["barbie", "Barbie"],
        ["batman", "Batman"],
        ["bluey", "Bluey"],
        ["building-blocks", "Building Blocks"],
        ["cars", "Cars"],
        ["cocomelon", "Cocomelon"],
        ["construction", "Construction"],
        ["disney-princess", "Disney Princess"],
        ["encanto", "Encanto"],
        ["frozen", "Frozen"],
        ["game-on", "Game On"],
        ["generic", "Generic"],
        ["harry-potter", "Harry Potter"],
        ["hello-kitty", "Hello Kitty"],
        ["jurassic-world", "Jurassic World"],
        ["justice-league", "Justice League"],
        ["lilo-stitch", "Lilo & Stitch"],
        ["mario", "Mario"],
        ["mermaid", "Mermaid"],
        ["mickey-mouse", "Mickey Mouse"],
        ["minecraft", "Minecraft"],
        ["minnie-mouse", "Minnie Mouse"],
        ["minions", "Minions"],
        ["monster-truck", "Monster Truck"],
        ["paw-patrol", "Paw Patrol"],
        ["pirate", "Pirate"],
        ["pokemon", "Pokemon"],
        ["roblox", "Roblox"],
        ["sesame-street", "Sesame Street"],
        ["shark", "Shark"],
        ["sonic", "Sonic"],
        ["spiderman", "Spiderman"],
        ["spongebob", "SpongeBob"],
        ["star-wars", "Star Wars"],
        ["sweet-treat", "Sweet Treat"],
        ["tea-party", "Tea Party"],
        ["tmnt", "TMNT"],
        ["toy-story", "Toy Story"],
        ["trolls", "Trolls"],
        ["unicorn", "Unicorn"],
        ["winnie-the-pooh", "Winnie the Pooh"],
      ]),
    ],
  }),

  c("costumes", "Costumes", {
    emoji: "🎭",
    featured: true,
    mode: "type",
    hint: "Halloween · Movie · Theme",
    children: [
      c("mens", "Men's Costumes", {
        children: leaves([
          ["funny-meme", "Funny / Meme"],
          ["historical", "Historical"],
          ["horror", "Horror"],
          ["inflatable", "Inflatable Costumes"],
          ["movie-tv", "Movie & TV Inspired"],
          ["occupations", "Occupations"],
          ["pirates-medieval", "Pirates & Medieval"],
          ["plus-size", "Plus Size"],
          ["superheroes", "Superheroes"],
          ["villains", "Villains"],
        ]),
      }),
      c("womens", "Women's Costumes", {
        children: leaves([
          ["fantasy", "Fantasy (Fairy, Angel, Witch)"],
          ["funny", "Funny"],
          ["historical", "Historical"],
          ["movie-tv", "Movie & TV Inspired"],
          ["occupations", "Occupations"],
          ["plus-size", "Plus Size"],
          ["princesses", "Princesses"],
          ["scary-horror", "Scary / Horror"],
          ["superheroes", "Superheroes"],
          ["villains", "Villains"],
        ]),
      }),
      c("kids", "Kids Costumes", {
        children: leaves([
          ["animals", "Animals"],
          ["babies", "Babies"],
          ["boys", "Boys"],
          ["cartoon-characters", "Cartoon Characters"],
          ["girls", "Girls"],
          ["halloween-classics", "Halloween Classics"],
          ["superheroes", "Superheroes"],
          ["toddlers", "Toddlers"],
        ]),
      }),
      c("theme", "Theme Costumes", {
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
      c("accessories", "Accessories", {
        children: leaves([
          ["fx-makeup", "FX Makeup"],
          ["hats", "Hats"],
          ["makeup", "Makeup"],
          ["masks", "Masks"],
          ["weapons", "Weapons (prop)"],
          ["wigs", "Wigs"],
        ]),
      }),
      c("superheroes", "Superheroes", {
        children: leaves([
          ["dc", "DC"],
          ["deluxe", "Deluxe"],
          ["marvel", "Marvel"],
        ]),
      }),
      c("horror-scary", "Horror & Scary", {
        children: leaves([
          ["clowns", "Clowns"],
          ["demons", "Demons"],
          ["haunted-dolls", "Haunted Dolls"],
          ["movie-horror", "Movie Horror"],
          ["vampires", "Vampires"],
          ["zombies", "Zombies"],
        ]),
      }),
      c("beach-tropical", "Beach & Tropical", {
        children: leaves([
          ["hawaiian-luau", "Hawaiian / Luau"],
          ["lifeguard", "Lifeguard"],
          ["pirates", "Pirates"],
        ]),
      }),
      c("funny", "Funny Costumes", {
        children: leaves([
          ["food-drink", "Food & Drink"],
          ["inflatable", "Inflatable"],
          ["meme", "Meme Costumes"],
        ]),
      }),
      c("movie-tv", "Movie & TV Costumes"),
    ],
  }),

  c("seasonal", "Seasonal", {
    emoji: "🍁",
    featured: true,
    mode: "occasion",
    hint: "Halloween · Christmas · Easter",
    children: leaves([
      ["christmas", "Christmas"],
      ["easter", "Easter"],
      ["fall", "Fall"],
      ["fathers-day", "Father's Day"],
      ["halloween", "Halloween"],
      ["hanukkah", "Hanukkah"],
      ["june-10th", "June 10th"],
      ["kwanzaa", "Kwanzaa"],
      ["mothers-day", "Mother's Day"],
      ["new-years", "New Year's"],
      ["st-patricks-day", "St. Patrick's Day"],
      ["thanksgiving", "Thanksgiving"],
      ["valentines-day", "Valentine's Day"],
    ]),
  }),

  c("party-supplies", "Party Supplies", {
    emoji: "🎉",
    featured: true,
    mode: "type",
    hint: "Favors · Candles · Tableware",
    children: leaves([
      ["beads", "Beads"],
      ["buttons", "Buttons"],
      ["candles", "Candles"],
      ["candy", "Candy"],
      ["catering", "Catering"],
      ["curtains", "Curtains"],
      ["favor-bags", "Favor Bags"],
      ["gift-bags", "Gift Bags"],
      ["hair-spray", "Hair Spray"],
      ["paper-shred", "Paper Shred"],
      ["party-favors", "Party Favors"],
      ["pinatas", "Piñatas"],
      ["puff-ball", "Puff Ball"],
      ["sashes", "Sashes"],
      ["silly-string", "Silly String"],
      ["streamers", "Streamers"],
      ["tiaras-crowns", "Tiaras / Crowns"],
      ["tissue-paper", "Tissue Paper"],
      ["wrapping-paper", "Wrapping Paper"],
    ]),
  }),

  c("themes-occasions", "Themes & Occasions", {
    emoji: "🥂",
    featured: true,
    mode: "occasion",
    hint: "Graduation · Bachelorette · Sports",
    children: [
      ...leaves([
        ["baby-shower", "Baby Shower"],
        ["bachelorette", "Bachelorette"],
        ["baseball", "Baseball"],
        ["basketball", "Basketball"],
        ["breast-cancer", "Breast Cancer"],
        ["casino", "Casino"],
      ]),
      c("decades", "Decades", {
        children: leaves([
          ["20s", "20s"],
          ["70s", "70s"],
          ["80s", "80s"],
          ["90s", "90s"],
        ]),
      }),
      ...leaves([
        ["dr-seuss", "Dr. Seuss"],
        ["fiesta", "Fiesta"],
        ["fishing", "Fishing"],
        ["football", "Football"],
        ["gasparilla", "Gasparilla"],
        ["golf", "Golf"],
      ]),
      c("graduation", "Graduation", {
        children: [
          c("balloons", "Balloons"),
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
          c("generic", "Generic"),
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
      c("military", "Military", {
        children: leaves([
          ["airforce", "Air Force"],
          ["army", "Army"],
          ["coast-guard", "Coast Guard"],
          ["marines", "Marines"],
          ["navy", "Navy"],
        ]),
      }),
      ...leaves([
        ["oktoberfest", "Oktoberfest"],
        ["patriotic", "Patriotic"],
        ["pride", "Pride"],
        ["retirement", "Retirement"],
        ["rock-n-roll", "Rock n Roll"],
        ["soccer", "Soccer"],
        ["softball", "Softball"],
        ["welcome-home", "Welcome Home"],
      ]),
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
