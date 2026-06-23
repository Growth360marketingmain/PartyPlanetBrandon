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
      c("latex-balloons", "Latex Balloons", {
        pinned: true,
        children: leaves([
          ["latex-5-inch", "5 Inch Latex"],
          ["latex-11-inch", "11 Inch Latex"],
          ["latex-17-inch", "17 Inch Latex"],
          ["latex-24-inch", "24 Inch Latex"],
          ["latex-36-inch", "36 Inch Latex"],
          ["latex-260q", "260Q Twisting"],
        ]),
      }),
      c("mylar-balloons", "Mylar Foil Balloons", {
        pinned: true,
        children: leaves([
          ["mylar-standard", "Standard Mylar"],
          ["mylar-super-shape", "Super Shape"],
          ["mylar-jumbo", "Jumbo Mylar"],
          ["mylar-jumbo-plus", "Jumbo Plus"],
          ["mylar-numbers", "Number Balloons"],
          ["mylar-letters", "Letter Balloons"],
          ["mylar-airloonz-airwalkers", "AirLoonz & AirWalkers"],
        ]),
      }),
      c("shaped-balloons", "Shaped Balloons", {
        pinned: true,
        children: leaves([
          ["shape-heart", "Heart"],
          ["shape-star", "Star"],
          ["shape-round", "Round"],
          ["shape-cubez", "Cubez"],
          ["shape-diamondz", "Diamondz"],
          ["shape-orbz", "Orbz"],
        ]),
      }),
      c("balloon-bouquets", "Balloon Bouquets", { pinned: true }),
      c("birthday-balloons", "Birthday Balloons", { pinned: true }),
      c("specialty-balloons", "Specialty Balloons", { pinned: true }),
      c("balloon-accessories", "Balloon Accessories", {
        pinned: true,
        children: leaves([
          ["balloon-helium", "Helium Tanks"],
          ["balloon-hi-float", "Hi-Float"],
          ["balloon-ribbon", "Balloon Ribbon"],
          ["balloon-pumps", "Pumps & Inflators"],
          ["balloon-weights", "Balloon Weights"],
          ["balloon-tassels", "Balloon Tassels"],
          ["balloon-kits", "Balloon Kits"],
        ]),
      }),
    ],
  }),

  c("birthdays", "Birthdays", {
    emoji: "🎂",
    featured: true,
    mode: "occasion",
    hint: "Milestones · Characters · Themes",
    children: [
      c("generic-birthday", "Generic Birthday Supplies", { pinned: true }),
      c("milestone-birthdays", "Milestone Birthdays", {
        pinned: true,
        children: leaves([
          ["milestone-16", "16th Birthday"],
          ["milestone-18", "18th Birthday"],
          ["milestone-21", "21st Birthday"],
          ["milestone-30", "30th Birthday"],
          ["milestone-40", "40th Birthday"],
          ["milestone-50", "50th Birthday"],
          ["milestone-60", "60th Birthday"],
          ["milestone-70", "70th Birthday"],
          ["milestone-80", "80th Birthday"],
          ["milestone-90", "90th Birthday"],
          ["milestone-100", "100th Birthday"],
        ]),
      }),
      c("licensed-character-themes", "Licensed Character Themes", {
        pinned: true,
        children: leaves([
          ["theme-avengers", "Avengers"],
          ["theme-baby-shark", "Baby Shark"],
          ["theme-barbie", "Barbie"],
          ["theme-batman", "Batman"],
          ["theme-bluey", "Bluey"],
          ["theme-cars", "Cars Disney"],
          ["theme-cocomelon", "CoComelon"],
          ["theme-disney-princess", "Disney Princess"],
          ["theme-encanto", "Encanto"],
          ["theme-frozen", "Frozen"],
          ["theme-harry-potter", "Harry Potter"],
          ["theme-hello-kitty", "Hello Kitty"],
          ["theme-jurassic-world", "Jurassic World"],
          ["theme-justice-league", "Justice League"],
          ["theme-lilo-stitch", "Lilo & Stitch"],
          ["theme-mario", "Super Mario"],
          ["theme-mickey-mouse", "Mickey Mouse"],
          ["theme-minnie-mouse", "Minnie Mouse"],
          ["theme-minecraft", "Minecraft"],
          ["theme-minions", "Minions"],
          ["theme-paw-patrol", "Paw Patrol"],
          ["theme-pokemon", "Pokémon"],
          ["theme-roblox", "Roblox"],
          ["theme-sesame-street", "Sesame Street"],
          ["theme-sonic", "Sonic the Hedgehog"],
          ["theme-spider-man", "Spider-Man"],
          ["theme-spongebob", "SpongeBob"],
          ["theme-star-wars", "Star Wars"],
          ["theme-tmnt", "TMNT Ninja Turtles"],
          ["theme-toy-story", "Toy Story"],
          ["theme-trolls", "Trolls"],
          ["theme-winnie-the-pooh", "Winnie the Pooh"],
        ]),
      }),
      c("generic-theme-birthdays", "Generic Theme Birthdays", {
        pinned: true,
        children: leaves([
          ["theme-building-blocks", "Building Blocks"],
          ["theme-construction", "Construction"],
          ["theme-gaming", "Gaming / Game On"],
          ["theme-mermaid", "Mermaid"],
          ["theme-monster-truck", "Monster Truck"],
          ["theme-pirate-birthday", "Pirate Birthday"],
          ["theme-shark", "Shark"],
          ["theme-sweets-candy", "Sweets & Candy"],
          ["theme-tea-party", "Tea Party"],
          ["theme-unicorn", "Unicorn"],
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
      c("graduation-decor", "Graduation Decor & Supplies", { pinned: true }),
      c("graduation-college", "College", {
        pinned: true,
        children: leaves([
          ["grad-uf", "UF Florida Gators"],
          ["grad-fsu", "FSU Florida State"],
          ["grad-usf", "USF South Florida"],
          ["grad-ucf", "UCF Central Florida"],
          ["grad-ut", "UT Tampa"],
          ["grad-hcc", "HCC Hillsborough"],
        ]),
      }),
      c("graduation-high-school", "High School", {
        pinned: true,
        children: leaves([
          ["grad-armwood", "Armwood High"],
          ["grad-bell-creek", "Bell Creek Academy"],
          ["grad-bloomingdale", "Bloomingdale High"],
          ["grad-brandon", "Brandon High"],
          ["grad-durant", "Durant High"],
          ["grad-east-bay", "East Bay High"],
          ["grad-newsome", "Newsome High"],
          ["grad-riverview", "Riverview High"],
          ["grad-spoto", "Spoto High"],
          ["grad-strawberry-crest", "Strawberry Crest High"],
        ]),
      }),
    ],
  }),

  c("seasonal", "Seasonal", {
    emoji: "🍁",
    featured: true,
    mode: "occasion",
    hint: "Halloween · Christmas · Valentine's",
    children: [
      c("halloween", "Halloween", { pinned: true }),
      c("christmas", "Christmas", { pinned: true }),
      c("thanksgiving", "Thanksgiving", { pinned: true }),
      c("easter", "Easter", { pinned: true }),
      c("valentines-day", "Valentine's Day", { pinned: true }),
      c("st-patricks-day", "St. Patrick's Day", { pinned: true }),
      c("new-years-eve", "New Year's Eve", { pinned: true }),
      c("mardi-gras", "Mardi Gras", { pinned: true }),
      c("fall", "Fall"),
      c("mothers-day", "Mother's Day"),
      c("fathers-day", "Father's Day"),
      c("hanukkah", "Hanukkah"),
      c("kwanzaa", "Kwanzaa"),
      c("juneteenth", "Juneteenth"),
    ],
  }),

  c("party-supplies", "Party Supplies", {
    emoji: "🎉",
    featured: true,
    mode: "type",
    hint: "Tableware · Favors · Candles",
    children: [
      c("solid-color-tableware", "Solid Color Tableware", {
        pinned: true,
        children: leaves([
          ["solid-color-plates", "Plates"],
          ["solid-color-cups", "Cups"],
          ["solid-color-napkins", "Napkins"],
          ["solid-color-tablecovers", "Tablecovers"],
          ["solid-color-cutlery", "Cutlery"],
          ["solid-color-serveware", "Serveware"],
        ]),
      }),
      c("catering-supplies", "Catering Supplies", { pinned: true }),
      c("party-favors", "Party Favors", { pinned: true }),
      c("favor-gift-bags", "Favor & Gift Bags", { pinned: true }),
      c("pinatas", "Piñatas", { pinned: true }),
      c("streamers-curtains", "Streamers & Curtains", { pinned: true }),
      c("tissue-paper-shred", "Tissue Paper & Paper Shred", { pinned: true }),
      c("wrapping-paper", "Wrapping Paper", { pinned: true }),
      c("candles", "Candles", { pinned: true }),
      c("tiaras-crowns", "Tiaras & Crowns", { pinned: true }),
      c("beads-necklaces", "Beads & Necklaces"),
      c("sashes", "Sashes"),
      c("buttons-pins", "Buttons & Pins"),
      c("colored-hair-spray", "Colored Hair Spray"),
      c("silly-string", "Silly String"),
      c("puff-balls", "Puff Balls"),
    ],
  }),

  c("costumes", "Costumes", {
    emoji: "🎭",
    featured: true,
    mode: "type",
    hint: "Men · Women · Kids · Accessories",
    children: [
      c("mens-costumes", "Men's Costumes", { pinned: true }),
      c("womens-costumes", "Women's Costumes", { pinned: true }),
      c("kids-costumes", "Kids Costumes", { pinned: true }),
      c("horror-scary-costumes", "Horror & Scary Costumes", { pinned: true }),
      c("superhero-costumes", "Superhero Costumes", { pinned: true }),
      c("movie-tv-costumes", "Movie & TV Costumes", { pinned: true }),
      c("funny-costumes", "Funny Costumes", { pinned: true }),
      c("pirates-medieval-costumes", "Pirates & Medieval Costumes", { pinned: true }),
      c("beach-tropical-costumes", "Beach & Tropical Costumes"),
      c("western-costumes", "Western Costumes"),
      c("masquerade-costumes", "Masquerade Costumes"),
      c("costume-accessories", "Costume Accessories", {
        pinned: true,
        children: leaves([
          ["costume-hats", "Hats"],
          ["costume-wigs", "Wigs"],
          ["costume-masks", "Masks"],
          ["costume-makeup", "Costume Makeup"],
          ["fx-makeup", "FX Makeup"],
          ["prop-weapons", "Prop Weapons"],
        ]),
      }),
    ],
  }),

  c("themes-occasions", "Themes & Occasions", {
    emoji: "🎊",
    featured: true,
    mode: "occasion",
    hint: "Baby Shower · Sports · Decades · Military",
    children: [
      c("baby-shower", "Baby Shower", { pinned: true }),
      c("bachelorette-party", "Bachelorette Party", { pinned: true }),
      c("retirement", "Retirement", { pinned: true }),
      c("welcome-home", "Welcome Home"),
      c("casino-night", "Casino Night", { pinned: true }),
      c("fiesta", "Fiesta", { pinned: true }),
      c("hawaiian-luau", "Hawaiian / Luau", { pinned: true }),
      c("oktoberfest", "Oktoberfest"),
      c("kentucky-derby", "Kentucky Derby"),
      c("gasparilla", "Gasparilla"),
      c("pride", "Pride", { pinned: true }),
      c("patriotic", "Patriotic", { pinned: true }),
      c("breast-cancer-awareness", "Breast Cancer Awareness"),
      c("dr-seuss", "Dr. Seuss"),
      c("rock-n-roll", "Rock n Roll"),
      c("decades", "Decades", {
        pinned: true,
        children: leaves([
          ["decade-1920s", "1920s"],
          ["decade-1970s", "1970s"],
          ["decade-1980s", "1980s"],
          ["decade-1990s", "1990s"],
        ]),
      }),
      c("sports", "Sports", {
        pinned: true,
        children: leaves([
          ["football-party", "Football"],
          ["baseball-party", "Baseball"],
          ["basketball-party", "Basketball"],
          ["hockey-party", "Hockey"],
          ["soccer-party", "Soccer"],
          ["softball-party", "Softball"],
          ["golf-party", "Golf"],
          ["fishing-party", "Fishing"],
        ]),
      }),
      c("military", "Military", {
        pinned: true,
        children: leaves([
          ["military-army", "Army"],
          ["military-navy", "Navy"],
          ["military-air-force", "Air Force"],
          ["military-marines", "Marines"],
          ["military-coast-guard", "Coast Guard"],
        ]),
      }),
    ],
  }),

  c("shop-by-color", "Shop by Color", {
    emoji: "🎨",
    featured: true,
    mode: "type",
    hint: "Tableware & solid color party supplies",
    children: leaves([
      ["color-black", "Black Tableware"],
      ["color-white", "White Tableware"],
      ["color-ivory", "Ivory Tableware"],
      ["color-clear", "Clear Tableware"],
      ["color-silver", "Silver Tableware"],
      ["color-gold", "Gold Tableware"],
      ["color-rose-gold", "Rose Gold Tableware"],
      ["color-red", "Red Tableware"],
      ["color-burgundy", "Burgundy Tableware"],
      ["color-pink", "Pink Tableware"],
      ["color-candy-pink", "Candy Pink Tableware"],
      ["color-magenta", "Magenta Tableware"],
      ["color-coral", "Coral Tableware"],
      ["color-orange", "Orange Tableware"],
      ["color-yellow", "Yellow Tableware"],
      ["color-school-bus-yellow", "School Bus Yellow Tableware"],
      ["color-lime", "Lime Green Tableware"],
      ["color-green", "Green Tableware"],
      ["color-mint", "Mint Green Tableware"],
      ["color-teal", "Teal Tableware"],
      ["color-pastel-blue", "Pastel Blue Tableware"],
      ["color-bermuda-blue", "Bermuda Blue Tableware"],
      ["color-cobalt-blue", "Cobalt Blue Tableware"],
      ["color-navy-blue", "Navy Blue Tableware"],
      ["color-lavender", "Lavender Tableware"],
      ["color-purple", "Purple Tableware"],
    ]),
  }),

];

/* -------------------------------------------------------------------------- */
/*  Reorder — surface hubs in customer-facing priority order.                 */
/* -------------------------------------------------------------------------- */

const HUB_ORDER = [
  "balloons",
  "party-supplies",
  "shop-by-color",
  "costumes",
  "seasonal",
  "themes-occasions",
  "graduation",
  "birthdays",
];
CATALOG.sort((a, b) => {
  const ai = HUB_ORDER.indexOf(a.slug);
  const bi = HUB_ORDER.indexOf(b.slug);
  return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
});

// Display-name overrides without changing slugs (slugs are SEO contracts).
const DISPLAY_NAME_OVERRIDES: Record<string, string> = {};
for (const cat of CATALOG) {
  const override = DISPLAY_NAME_OVERRIDES[cat.slug];
  if (override) cat.name = override;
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

