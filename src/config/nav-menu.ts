/**
 * Single source of truth for the shop navigation (desktop mega menu and the
 * phone menu). Departments are curated groupings of real WooCommerce category
 * slugs; `resolveNavMenu` turns them into links using the live category tree,
 * so every link follows the storefront's /shop/... route and categories with
 * no products are never promoted. Static links (`href`) must be site routes.
 */

const MEDIA = "https://backendpartyplanetbrandon.com/wp-content/uploads";

export type NavLinkDef = { label: string; slug?: string; href?: string };
export type NavGroupDef = { heading: string; links: NavLinkDef[]; more?: NavLinkDef };
export type NavFeature = {
  title: string;
  body: string;
  cta: string;
  href: string;
  image: string;
  alt: string;
};
type Season = "winter" | "spring" | "fall";

export type NavDepartmentDef = {
  id: string;
  label: string;
  /** Woo category slug the department label links to. */
  slug: string;
  viewAll: string;
  /** Extra "view all" links for departments that combine two Woo hubs. */
  alsoViewAll?: NavLinkDef[];
  columns: NavGroupDef[][];
  /** Holidays: each column belongs to a season so the current one leads. */
  columnSeasons?: Season[];
  swatches?: { heading: string; note: string; colors: NavLinkDef[] };
  feature?: (ctx: { christmas: boolean }) => NavFeature | null;
};

export type NavLink = { label: string; href: string };
export type NavGroup = { heading: string; links: NavLink[]; more?: NavLink };
export type NavSwatch = NavLink & { slug: string };
export type NavDepartment = {
  id: string;
  label: string;
  href: string;
  viewAll: NavLink;
  alsoViewAll: NavLink[];
  columns: NavGroup[][];
  swatches: { heading: string; note: string; colors: NavSwatch[] } | null;
  feature: NavFeature | null;
};

/** Minimal shape of a live category node (see useLiveWooCategories). */
export type CategoryTreeNode = {
  slug: string;
  descendant_product_count: number;
  children: CategoryTreeNode[];
};
export type CategoryIndex = Map<string, { path: string; count: number }>;

const l = (label: string, slug: string): NavLinkDef => ({ label, slug });
const page = (label: string, href: string): NavLinkDef => ({ label, href });

export const NAV_DEPARTMENTS: NavDepartmentDef[] = [
  {
    id: "balloons",
    label: "Balloons",
    slug: "balloons",
    viewAll: "View all balloons",
    columns: [
      [
        {
          heading: "Shop by type",
          links: [
            l("Latex Balloons", "latex"),
            l("Foil / Mylar Balloons", "mylar"),
            l("Number Balloons", "number-balloons"),
            l("Letter Balloons", "letter-balloons"),
            l("Jumbo Foil Balloons", "jumbo"),
            l("Shaped Balloons", "shapes"),
            l("Birthday Balloons", "birthday-balloons"),
            l("AirLoonz & AirWalkers", "airloonz-airwalker"),
          ],
        },
      ],
      [
        {
          heading: "Balloon arrangements",
          links: [
            l("Balloon Bouquets", "bouquets"),
            page("Balloon Décor & Arches", "/balloon-decor-arches-columns"),
            l("Specialty Balloons", "specialty-balloons"),
          ],
        },
        {
          heading: "Accessories",
          links: [
            l("Balloon Weights", "balloon-weights"),
            l("Ribbon", "ribbon"),
            l("Pumps & Inflators", "pump-inflators"),
          ],
          more: l("All accessories", "balloon-accessories"),
        },
      ],
      [
        {
          heading: "Services & inspiration",
          links: [
            page("Balloon Delivery", "/balloon-delivery-tampa"),
            page("Helium Filling", "/helium-balloon-filling-brandon"),
            page("Balloon Color Chart", "/color-chart"),
          ],
        },
      ],
    ],
    feature: () => ({
      title: "Make their day extraordinary.",
      body: "Choose your colors and we build the bouquet in our Brandon store.",
      cta: "Customize a bouquet",
      href: "/shop/balloons/bouquets",
      image: `${MEDIA}/2026/07/Ballooon-Bouquets-1.png`,
      alt: "Black and gold Happy Birthday balloon bouquet",
    }),
  },
  {
    id: "party-supplies",
    label: "Party Supplies",
    slug: "party-supplies",
    viewAll: "View all party supplies",
    columns: [
      [
        {
          heading: "Tableware & serving",
          links: [
            l("Catering Supplies", "catering-supplies"),
            l("Solid Color Tableware", "shop-by-color"),
            l("Candles", "candles"),
          ],
        },
        {
          heading: "Wearables",
          links: [
            l("Sashes", "sashes"),
            l("Tiaras & Crowns", "tiaras-crowns"),
            l("Beads", "beads"),
            l("Buttons", "buttons"),
            l("Colored Hair Spray", "hair-spray"),
          ],
        },
      ],
      [
        {
          heading: "Decorations",
          links: [
            l("Streamers", "streamers"),
            l("Party Curtains", "party-curtains"),
            l("Tissue Paper", "tissue-paper"),
            l("Paper Shred", "paper-shred"),
          ],
        },
      ],
      [
        {
          heading: "Favors & gifts",
          links: [
            l("Party Favors", "party-favors"),
            l("Piñatas", "pinatas"),
            l("Favor Bags", "favor-bags"),
            l("Gift Bags", "gift-bags"),
            l("Wrapping Paper", "wrapping-paper"),
          ],
        },
      ],
    ],
    feature: () => ({
      title: "Decorate in minutes.",
      body: "Foil curtains, streamers and backdrops that make any room party-ready.",
      cta: "Shop party curtains",
      href: "/shop/party-supplies/party-curtains",
      image: `${MEDIA}/2026/07/il_1080xN-3945164758_87ck-jpg.jpg`,
      alt: "Gold foil door curtain",
    }),
  },
  {
    id: "birthdays-themes",
    label: "Birthdays & Themes",
    slug: "birthdays",
    viewAll: "View all birthdays",
    alsoViewAll: [l("View all themes & occasions", "themes-occasions")],
    columns: [
      [
        {
          heading: "Birthdays",
          links: [
            l("Birthday Party Supplies", "generic"),
            l("Birthday Balloons", "birthday-balloons"),
          ],
        },
        {
          heading: "Milestone birthdays",
          links: [
            l("16th Birthday", "16th"),
            l("21st Birthday", "21st"),
            l("30th Birthday", "30th"),
            l("40th Birthday", "40th"),
            l("50th Birthday", "50th"),
            l("60th Birthday", "60th"),
          ],
          more: l("All milestones", "milestone-birthday"),
        },
      ],
      [
        {
          heading: "Character themes",
          links: [
            l("Bluey", "bluey"),
            l("Paw Patrol", "paw-patrol"),
            l("Spider-Man", "spiderman"),
            l("Disney Princess", "disney-princess"),
            l("Minecraft", "minecraft"),
            l("Super Mario", "mario"),
            l("Frozen", "frozen"),
            l("Batman", "batman"),
            l("Toy Story", "toy-story"),
          ],
          more: l("All character themes", "birthdays"),
        },
      ],
      [
        {
          heading: "Party themes",
          links: [
            l("Pirate", "pirate"),
            l("Construction", "construction"),
            l("Unicorn", "unicorn"),
            l("Mermaid", "mermaid"),
            l("Game On", "game-on"),
            l("Fiesta", "fiesta"),
            l("Hawaiian Luau", "hawaiian"),
            l("Decades", "decades"),
            l("Casino Night", "casino"),
          ],
        },
      ],
      [
        {
          heading: "Celebrations",
          links: [
            l("Graduation", "graduation"),
            l("Baby Shower", "baby-shower"),
            l("Retirement", "retirement"),
            l("Bachelorette", "bachelorette"),
            l("Welcome Home", "welcome-home"),
            l("Military", "military"),
            l("Patriotic", "patriotic"),
            l("Football", "football"),
            l("Gasparilla", "gasparilla"),
          ],
          more: l("All themes & occasions", "themes-occasions"),
        },
      ],
    ],
  },
  {
    id: "costumes",
    label: "Costumes",
    slug: "costumes",
    viewAll: "View all costumes",
    columns: [
      [
        {
          heading: "Shop by age",
          links: [
            l("Women's Costumes", "womens-costumes"),
            l("Men's Costumes", "mens-costumes"),
            l("Kids' Costumes", "kids-costumes"),
            l("Pet Costumes", "pet-costumes"),
          ],
        },
        {
          heading: "Shop by style",
          links: [
            l("Movie & TV", "movie-tv-costumes"),
            l("Horror & Scary", "horror-scary"),
            l("Funny", "funny-costumes"),
            l("Pirates", "pirates"),
            l("Masquerade", "masquerade"),
            l("Mardi Gras", "mardi-gras"),
          ],
        },
      ],
      [
        {
          heading: "Accessories",
          links: [
            l("Hats", "hats"),
            l("Wigs", "wigs"),
            l("Masks", "masks"),
            l("FX Makeup", "fx-makeup"),
            l("Prop Weapons", "weapons-prop"),
            l("Makeup & Accessories", "costume-accessories-makeup"),
          ],
          more: l("All accessories", "accessories"),
        },
      ],
    ],
    feature: ({ christmas }) =>
      christmas
        ? {
            title: "Santa suits & more.",
            body: "Classic Santa suits, elf outfits, hats and beards for parties and photos.",
            cta: "Shop Santa suits",
            href: "/search?q=santa",
            image: `${MEDIA}/2026/08/7509_2.jpg`,
            alt: "Adult Santa suit costume",
          }
        : {
            title: "Costumes for every party.",
            body: "Adult, kids and group costumes with the hats, wigs and makeup to finish the look.",
            cta: "Shop costumes",
            href: "/shop/costumes",
            image: `${MEDIA}/2026/10/31491-3-scaled.jpg`,
            alt: "Pirate costume",
          },
  },
  {
    id: "holidays",
    label: "Holidays",
    slug: "seasonal",
    viewAll: "View all holidays",
    columnSeasons: ["winter", "fall", "spring"],
    columns: [
      [
        {
          heading: "Christmas & winter",
          links: [
            l("Christmas", "christmas-seasonal"),
            l("Christmas Balloons", "christmas-ballooons"),
            l("Hanukkah", "hanukkah"),
            l("New Year's", "new-years"),
          ],
        },
      ],
      [
        {
          heading: "Halloween & fall",
          links: [
            l("Halloween", "halloween"),
            l("Decorations & Animatronics", "decorations-props-animatronics"),
            l("Trick-or-Treat", "trick-or-treat-supplies"),
            l("Fall", "fall"),
            l("Thanksgiving", "thanksgiving"),
          ],
        },
      ],
      [
        {
          heading: "Spring & summer",
          links: [
            l("Valentine's Day", "valentines-day"),
            l("Mardi Gras", "mardi-gras-themes-occasions"),
            l("St. Patrick's Day", "st-patricks-day-seasonal"),
            l("Easter", "easter"),
            l("Mother's Day", "mothers-day"),
            l("Father's Day", "fathers-day"),
            l("Patriotic", "patriotic"),
          ],
        },
      ],
    ],
    feature: ({ christmas }) =>
      christmas
        ? {
            title: "Christmas is coming.",
            body: "Holiday balloons, tableware and decorations, ready for pickup in Brandon.",
            cta: "Shop Christmas",
            href: "/shop/seasonal/christmas-seasonal",
            image: `${MEDIA}/2026/07/eyJ3Ijo2MDAsImgiOjYwMCwic2NvcGUiOiJhcHAifQ_720x_a134be5c-bf8c-42ac-b399-9ac5c8fe9e29.jpg`,
            alt: "Red-nosed reindeer foil balloon",
          }
        : null,
  },
  {
    id: "shop-by-color",
    label: "Shop by Color",
    slug: "shop-by-color",
    viewAll: "View all colors",
    columns: [],
    swatches: {
      heading: "Solid color tableware & supplies",
      note: "Plates, cups, napkins and table covers to match any color scheme.",
      colors: [
        l("White", "white"),
        l("Ivory", "ivory"),
        l("Clear", "clear"),
        l("Silver", "silver"),
        l("Gold", "gold"),
        l("Rose Gold", "rose-gold"),
        l("Black", "black"),
        l("Red", "red"),
        l("Burgundy", "burgundy"),
        l("Pink", "pink"),
        l("Candy Pink", "candy-pink"),
        l("Magenta", "magenta"),
        l("Coral", "coral"),
        l("Orange", "orange"),
        l("Yellow", "yellow"),
        l("School Bus Yellow", "school-bus-yellow"),
        l("Lime", "lime"),
        l("Green", "green"),
        l("Mint", "mint"),
        l("Bermuda Blue", "bermuda-blue"),
        l("Pastel Blue", "pastel-blue"),
        l("Cobalt Blue", "cobalt-blue"),
        l("Navy", "navy"),
        l("Lavender", "lavender"),
        l("Purple", "purple"),
      ],
    },
  },
];

/** Slug -> full /shop path and product count, from the live category tree. */
export function indexCategoryTree(tree: CategoryTreeNode[]): CategoryIndex {
  const index: CategoryIndex = new Map();
  const walk = (nodes: CategoryTreeNode[], prefix: string) => {
    for (const node of nodes) {
      const slug = node.slug.toLowerCase();
      const path = prefix ? `${prefix}/${slug}` : slug;
      if (!index.has(slug)) index.set(slug, { path, count: node.descendant_product_count });
      walk(node.children, path);
    }
  };
  walk(tree, "");
  return index;
}

/** Season that leads the Holidays menu (America/New_York calendar month). */
export function currentSeason(now: Date): Season {
  const month = Number(
    new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", month: "numeric" }).format(now),
  );
  if (month >= 8 && month <= 10) return "fall";
  if (month >= 11 || month === 1) return "winter";
  return "spring";
}

type ResolveOptions = { now?: Date; christmas?: boolean };

/**
 * Builds the menu. With an `index` (live tree loaded) links point at the full
 * category path and empty or unknown categories are dropped. Without one
 * (still loading) links use /shop/<slug>, which the shop resolves directly.
 */
export function resolveNavMenu(
  index: CategoryIndex | null,
  { now = new Date(), christmas = false }: ResolveOptions = {},
): NavDepartment[] {
  const resolve = (def: NavLinkDef): NavLink | null => {
    if (def.href) return { label: def.label, href: def.href };
    if (!def.slug) return null;
    if (!index) return { label: def.label, href: `/shop/${def.slug}` };
    const hit = index.get(def.slug.toLowerCase());
    if (!hit || hit.count <= 0) return null;
    return { label: def.label, href: `/shop/${hit.path}` };
  };
  const season = currentSeason(now);

  return NAV_DEPARTMENTS.map((dept) => {
    let columns = dept.columns
      .map((column) =>
        column
          .map((group) => ({
            heading: group.heading,
            links: group.links.map(resolve).filter((x): x is NavLink => x !== null),
            more: group.more ? resolve(group.more) ?? undefined : undefined,
          }))
          .filter((group) => group.links.length > 0),
      );
    if (dept.columnSeasons) {
      const seasons = dept.columnSeasons;
      const order = columns.map((col, i) => ({ col, lead: seasons[i] === season ? 0 : 1, i }));
      order.sort((a, b) => a.lead - b.lead || a.i - b.i);
      columns = order.map((o) => o.col);
    }
    columns = columns.filter((column) => column.length > 0);

    const self = resolve({ label: dept.viewAll, slug: dept.slug }) ?? {
      label: dept.viewAll,
      href: `/shop/${dept.slug}`,
    };
    return {
      id: dept.id,
      label: dept.label,
      href: self.href,
      viewAll: self,
      alsoViewAll: (dept.alsoViewAll ?? []).map(resolve).filter((x): x is NavLink => x !== null),
      columns,
      swatches: dept.swatches
        ? {
            heading: dept.swatches.heading,
            note: dept.swatches.note,
            colors: dept.swatches.colors
              .map((c) => {
                const link = resolve(c);
                return link ? { ...link, slug: c.slug as string } : null;
              })
              .filter((x): x is NavSwatch => x !== null),
          }
        : null,
      feature: dept.feature?.({ christmas }) ?? null,
    };
  });
}

/**
 * Buttons that live in the main menu bar itself, right after the departments.
 * These are storefront pages rather than categories, so they never depend on
 * the live category tree and always show.
 */
export const NAV_BAR_LINKS: NavLink[] = [
  { label: "Balloon Book", href: "/balloon-book" },
  { label: "Balloon Menu", href: "/balloon-menu" },
];

/** Static site pages the menus link to (also used by the mobile quick links). */
export const NAV_SERVICE_LINKS: NavLink[] = [
  { label: "Balloon Delivery", href: "/balloon-delivery-tampa" },
  { label: "Balloon Menu", href: "/balloon-menu" },
  { label: "Balloon Book", href: "/balloon-book" },
  { label: "Track an Order", href: "/track-order" },
  { label: "Saved Items", href: "/favorites" },
];
