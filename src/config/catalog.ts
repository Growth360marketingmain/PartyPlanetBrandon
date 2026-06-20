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
  /** Hide from menus/sidebars but keep slug resolvable + filters working. */
  hideInMenu?: boolean;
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
    hint: "All bouquets",
  }),

  c("birthday", "Birthday", {
    emoji: "🎂",
    featured: true,
    mode: "occasion",
    hint: "Balloons · Bouquets · Tableware · Characters",
    children: [
      c("general-birthday", "General Birthday", { pinned: true }),
      c("birthday-balloons", "Birthday Balloons", { pinned: true }),
      c("birthday-balloon-bouquets", "Birthday Balloon Bouquets", { pinned: true }),
      c("birthday-party-supplies", "Birthday Party Supplies", { pinned: true }),
      c("birthday-candles", "Birthday Candles", { pinned: true }),
      c("birthday-tableware", "Birthday Tableware", { pinned: true }),
      c("kids-birthday", "Kids Birthday", { pinned: true }),
      c("adult-birthday", "Adult Birthday", { pinned: true }),
      c("milestone-birthday", "Milestone Birthday", { pinned: true }),
      c("character-birthday", "Character Birthday", {
        pinned: true,
        children: leaves([
          ["avengers", "Avengers"],
          ["baby-shark", "Baby Shark"],
          ["barbie", "Barbie"],
          ["batman", "Batman"],
          ["bluey", "Bluey"],
          ["building-blocks", "Building Blocks"],
          ["cars", "Cars"],
          ["cocomelon", "CoComelon"],
          ["construction", "Construction"],
          ["disney-princess", "Disney Princess"],
          ["encanto", "Encanto"],
          ["frozen", "Frozen"],
          ["gaming", "Gaming"],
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
          ["pokemon", "Pokémon"],
          ["roblox", "Roblox"],
          ["sesame-street", "Sesame Street"],
          ["shark", "Shark"],
          ["sonic", "Sonic"],
          ["spiderman", "Spider-Man"],
          ["spongebob", "SpongeBob"],
          ["star-wars", "Star Wars"],
          ["sweet-treat", "Sweet Treat"],
          ["tea-party", "Tea Party"],
          ["ninja-turtles", "Ninja Turtles"],
          ["toy-story", "Toy Story"],
          ["trolls", "Trolls"],
          ["unicorn", "Unicorn"],
          ["winnie-the-pooh", "Winnie the Pooh"],
        ]),
      }),
    ],
  }),

  c("graduation", "Graduation", {
    emoji: "🎓",
    featured: true,
    mode: "occasion",
    hint: "Balloons · Bouquets · Schools · Tableware",
    children: [
      c("general-graduation", "General Graduation", { pinned: true }),
      c("graduation-balloons", "Graduation Balloons", { pinned: true }),
      c("graduation-balloon-bouquets", "Graduation Balloon Bouquets", { pinned: true }),
      c("graduation-party-supplies", "Graduation Party Supplies", { pinned: true }),
      c("graduation-decorations", "Graduation Decorations", { pinned: true }),
      c("graduation-tableware", "Graduation Tableware", { pinned: true }),
      c("high-school-graduation", "High School Graduation", {
        pinned: true,
        children: leaves([
          ["armwood-graduation", "Armwood"],
          ["bell-creek-academy-graduation", "Bell Creek Academy"],
          ["bloomingdale-graduation", "Bloomingdale"],
          ["brandon-graduation", "Brandon"],
          ["durant-graduation", "Durant"],
          ["east-bay-graduation", "East Bay"],
          ["newsome-graduation", "Newsome"],
          ["riverview-graduation", "Riverview"],
          ["spoto-graduation", "Spoto"],
          ["strawberry-crest-graduation", "Strawberry Crest"],
        ]),
      }),
      c("college-graduation", "College Graduation", {
        pinned: true,
        children: leaves([
          ["fsu-graduation", "FSU"],
          ["ucf-graduation", "UCF"],
          ["usf-graduation", "USF"],
          ["uf-graduation", "UF"],
          ["ut-graduation", "UT"],
          ["hcc-graduation", "HCC"],
        ]),
      }),
      c("school-spirit", "School Spirit"),
    ],
  }),

  c("seasonal-holiday", "Seasonal & Holiday", {
    emoji: "🍁",
    featured: true,
    mode: "occasion",
    hint: "Halloween · Christmas · Valentine's",
    children: [
      c("halloween", "Halloween", { pinned: true }),
      c("christmas", "Christmas", { pinned: true }),
      c("new-years", "New Year's", { pinned: true }),
      c("valentines-day", "Valentine's Day", { pinned: true }),
      c("easter", "Easter", { pinned: true }),
      c("st-patricks-day", "St. Patrick's Day", { pinned: true }),
      c("thanksgiving", "Thanksgiving", { pinned: true }),
      c("mothers-day", "Mother's Day", { pinned: true }),
      c("fathers-day", "Father's Day", { pinned: true }),
      c("fall", "Fall"),
      c("hanukkah", "Hanukkah"),
      c("kwanzaa", "Kwanzaa"),
    ],
  }),

  c("party-supplies", "Party Supplies", {
    emoji: "🎉",
    featured: true,
    mode: "type",
    hint: "Tableware · Favors · Candles",
    children: [
      c("tableware", "Tableware", {
        pinned: true,
        children: leaves([
          ["plates", "Plates"],
          ["cups", "Cups"],
          ["napkins", "Napkins"],
          ["forks", "Forks"],
          ["knives", "Knives"],
          ["spoons", "Spoons"],
          ["table-covers", "Table Covers"],
        ]),
      }),
      c("candles", "Candles", { pinned: true }),
      c("party-favors", "Party Favors", { pinned: true }),
      c("pinatas", "Piñatas", { pinned: true }),
      c("streamers", "Streamers", { pinned: true }),
      c("gift-bags", "Gift Bags", { pinned: true }),
      c("favor-bags", "Favor Bags", { pinned: true }),
      c("tiaras-crowns", "Tiaras & Crowns", { pinned: true }),
      c("tissue-paper", "Tissue Paper", { pinned: true }),
      c("wrapping-paper", "Wrapping Paper", { pinned: true }),
      c("beads", "Beads"),
      c("buttons", "Buttons"),
      c("catering-supplies", "Catering Supplies"),
      c("party-curtains", "Party Curtains"),
      c("hair-spray", "Hair Spray"),
      c("paper-shred", "Paper Shred"),
      c("puff-balls", "Puff Balls"),
      c("sashes", "Sashes"),
      c("silly-string", "Silly String"),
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
      c("costume-accessories", "Costume Accessories", {
        pinned: true,
        children: leaves([
          ["wigs", "Wigs"],
          ["masks", "Masks"],
          ["hats", "Hats"],
          ["makeup", "Makeup"],
          ["fx-makeup", "FX Makeup"],
          ["costume-props", "Costume Props"],
        ]),
      }),
      c("horror-costumes", "Horror Costumes", { pinned: true }),
      c("funny-costumes", "Funny Costumes", { pinned: true }),
      c("superhero-costumes", "Superhero Costumes", { pinned: true }),
      c("movie-tv-costumes", "Movie & TV Costumes", { pinned: true }),
      c("theme-costumes", "Theme Costumes", {
        pinned: true,
        children: leaves([
          ["decade-costumes", "Decade Costumes"],
          ["pirate-medieval-costumes", "Pirate & Medieval Costumes"],
          ["western-costumes", "Western Costumes"],
          ["mardi-gras-costumes", "Mardi Gras Costumes"],
          ["masquerade-costumes", "Masquerade Costumes"],
          ["christmas-costumes", "Christmas Costumes"],
        ]),
      }),
      c("beach-tropical-costumes", "Beach & Tropical"),
    ],
  }),

  c("themes-occasions", "Themes & Occasions", {
    emoji: "🎊",
    featured: true,
    mode: "occasion",
    hint: "Baby Shower · Sports · Decades · Military",
    children: [
      c("baby-shower", "Baby Shower", { pinned: true }),
      c("bachelorette", "Bachelorette", { pinned: true }),
      c("dr-seuss", "Dr. Seuss", { pinned: true }),
      c("decades", "Decades", {
        pinned: true,
        children: leaves([
          ["1920s", "1920s"],
          ["1970s", "1970s"],
          ["1980s", "1980s"],
          ["1990s", "1990s"],
        ]),
      }),
      c("sports", "Sports", {
        pinned: true,
        children: leaves([
          ["baseball", "Baseball"],
          ["basketball", "Basketball"],
          ["football", "Football"],
          ["golf", "Golf"],
          ["hockey", "Hockey"],
          ["soccer", "Soccer"],
          ["softball", "Softball"],
        ]),
      }),
      c("fiesta", "Fiesta", { pinned: true }),
      c("casino", "Casino", { pinned: true }),
      c("hawaiian-luau", "Hawaiian & Luau", { pinned: true }),
      c("patriotic", "Patriotic", { pinned: true }),
      c("military", "Military", {
        pinned: true,
        children: leaves([
          ["air-force", "Air Force"],
          ["army", "Army"],
          ["coast-guard", "Coast Guard"],
          ["marines", "Marines"],
          ["navy", "Navy"],
        ]),
      }),
      c("retirement", "Retirement"),
      c("welcome-home", "Welcome Home"),
      c("mardi-gras", "Mardi Gras"),
      c("gasparilla", "Gasparilla"),
      c("breast-cancer-awareness", "Breast Cancer Awareness"),
      c("kentucky-derby", "Kentucky Derby"),
      c("oktoberfest", "Oktoberfest"),
      c("rock-roll", "Rock & Roll"),
      c("fishing", "Fishing"),
    ],
  }),

  c("custom-printing", "Custom Printing", {
    emoji: "🖨️",
    featured: true,
    mode: "type",
    hint: "Banners · Signs · Personalized",
    children: [
      c("banners", "Banners", { pinned: true }),
      c("yard-signs", "Yard Signs", { pinned: true }),
      c("signs", "Signs", { pinned: true }),
      c("stickers", "Stickers", { pinned: true }),
      c("apparel", "Apparel", { pinned: true }),
      c("custom-cake-toppers", "Cake Toppers", { pinned: true }),
      c("custom-other", "Other Custom"),
    ],
  }),

  c("party-rentals", "Party Rentals", {
    emoji: "🪑",
    featured: true,
    mode: "type",
    hint: "Tables · Tents · Inflatables",
    children: [
      c("rental-tables", "Tables", { pinned: true }),
      c("rental-chairs", "Chairs", { pinned: true }),
      c("rental-tents", "Tents & Canopies", { pinned: true }),
      c("rental-linens", "Linens", { pinned: true }),
      c("rental-concession", "Concession Machines", { pinned: true }),
      c("rental-inflatables", "Inflatables", { pinned: true }),
      c("rental-decor", "Decor Rentals", { pinned: true }),
    ],
  }),

  c("sale", "Sale", {
    emoji: "🏷️",
    featured: true,
    mode: "type",
    hint: "Limited-time deals · Clearance",
  }),
];

/* -------------------------------------------------------------------------- */
/*  Reorder — surface hubs in customer-facing priority order.                 */
/* -------------------------------------------------------------------------- */

const HUB_ORDER = [
  "balloons",
  "balloon-bouquets",
  "party-supplies",
  "custom-printing",
  "costumes",
  "seasonal-holiday",
  "themes-occasions",
  "graduation",
  "birthday",
  "party-rentals",
  "sale",
];
CATALOG.sort((a, b) => {
  const ai = HUB_ORDER.indexOf(a.slug);
  const bi = HUB_ORDER.indexOf(b.slug);
  return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
});

// Display-name overrides without changing slugs (slugs are SEO contracts).
const DISPLAY_NAME_OVERRIDES: Record<string, string> = {
  "seasonal-holiday": "Holidays & Seasonal",
};
for (const cat of CATALOG) {
  const override = DISPLAY_NAME_OVERRIDES[cat.slug];
  if (override) cat.name = override;
}

// Add Juneteenth + a few naming cleanups to Seasonal & Holiday children.
const seasonal = CATALOG.find((c) => c.slug === "seasonal-holiday");
if (seasonal?.children && !seasonal.children.some((c) => c.slug === "juneteenth")) {
  seasonal.children.push(c("juneteenth", "Juneteenth"));
}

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

