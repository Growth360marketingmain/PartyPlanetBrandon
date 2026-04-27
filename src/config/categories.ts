/**
 * Master category tree for Party Planet.
 *
 * Design notes:
 * - Single source of truth — used by the mega menu, mobile nav, and category
 *   landing pages. When products are added, they reference categories by `slug`.
 * - Multi-tag model: products can belong to multiple categories AND carry
 *   filterable attributes (color, theme, age, gender, occasion, season).
 *   Duplicates that previously appeared in the raw list (e.g. Superheroes
 *   under Men's/Women's/Kids/Themes) are deduped here — gender/age live as
 *   product tags instead.
 * - Slugs are kebab-case, URL-safe, and stable. Don't rename without a redirect.
 */

export type CategoryNode = {
  name: string;
  slug: string;
  /** Optional short description shown on landing pages and used for SEO meta. */
  description?: string;
  /** Optional emoji/icon hint for menu rendering. */
  icon?: string;
  children?: CategoryNode[];
};

/** Filterable product attributes that are NOT categories. Use as tags. */
export const PRODUCT_FILTERS = {
  gender: ["Men", "Women", "Unisex", "Kids", "Boys", "Girls", "Toddlers", "Babies"],
  size: ["Standard", "Plus Size", "One Size"],
  season: [
    "Christmas",
    "Easter",
    "Fall",
    "Halloween",
    "Hanukkah",
    "Kwanzaa",
    "New Year's",
    "St. Patrick's Day",
    "Thanksgiving",
    "Valentine's Day",
    "Mother's Day",
    "Father's Day",
  ],
} as const;

export const CATEGORIES: CategoryNode[] = [
  {
    name: "Costumes",
    slug: "costumes",
    description: "Costumes for every age, occasion, and theme.",
    children: [
      {
        name: "Men's Costumes",
        slug: "costumes-mens",
        children: [
          { name: "Funny & Meme", slug: "costumes-mens-funny" },
          { name: "Historical", slug: "costumes-mens-historical" },
          { name: "Inflatable", slug: "costumes-mens-inflatable" },
          { name: "Occupations", slug: "costumes-mens-occupations" },
          { name: "Pirates & Medieval", slug: "costumes-mens-pirates-medieval" },
          { name: "Plus Size", slug: "costumes-mens-plus-size" },
          { name: "Villains", slug: "costumes-mens-villains" },
        ],
      },
      {
        name: "Women's Costumes",
        slug: "costumes-womens",
        children: [
          { name: "Fantasy (Fairy, Angel, Witch)", slug: "costumes-womens-fantasy" },
          { name: "Funny", slug: "costumes-womens-funny" },
          { name: "Historical", slug: "costumes-womens-historical" },
          { name: "Occupations", slug: "costumes-womens-occupations" },
          { name: "Plus Size", slug: "costumes-womens-plus-size" },
          { name: "Princesses", slug: "costumes-womens-princesses" },
          { name: "Villains", slug: "costumes-womens-villains" },
        ],
      },
      {
        name: "Kids Costumes",
        slug: "costumes-kids",
        children: [
          { name: "Animals", slug: "costumes-kids-animals" },
          { name: "Babies", slug: "costumes-kids-babies" },
          { name: "Boys", slug: "costumes-kids-boys" },
          { name: "Cartoon Characters", slug: "costumes-kids-cartoon" },
          { name: "Girls", slug: "costumes-kids-girls" },
          { name: "Halloween Classics", slug: "costumes-kids-halloween-classics" },
          { name: "Toddlers", slug: "costumes-kids-toddlers" },
        ],
      },
      {
        name: "Superheroes",
        slug: "costumes-superheroes",
        description: "DC, Marvel, and deluxe superhero costumes for all ages.",
        children: [
          { name: "DC", slug: "costumes-superheroes-dc" },
          { name: "Marvel", slug: "costumes-superheroes-marvel" },
          { name: "Deluxe", slug: "costumes-superheroes-deluxe" },
        ],
      },
      {
        name: "Horror & Scary",
        slug: "costumes-horror",
        children: [
          { name: "Clowns", slug: "costumes-horror-clowns" },
          { name: "Demons", slug: "costumes-horror-demons" },
          { name: "Haunted Dolls", slug: "costumes-horror-haunted-dolls" },
          { name: "Movie Horror", slug: "costumes-horror-movie" },
          { name: "Vampires", slug: "costumes-horror-vampires" },
          { name: "Zombies", slug: "costumes-horror-zombies" },
        ],
      },
      {
        name: "Movie & TV",
        slug: "costumes-movie-tv",
      },
      {
        name: "Funny",
        slug: "costumes-funny",
        children: [
          { name: "Food & Drink", slug: "costumes-funny-food-drink" },
          { name: "Inflatable", slug: "costumes-funny-inflatable" },
          { name: "Memes", slug: "costumes-funny-memes" },
        ],
      },
      {
        name: "Beach & Tropical",
        slug: "costumes-beach-tropical",
        children: [
          { name: "Hawaiian / Luau", slug: "costumes-beach-hawaiian" },
          { name: "Lifeguard", slug: "costumes-beach-lifeguard" },
        ],
      },
      {
        name: "Decade & Theme",
        slug: "costumes-themed",
        children: [
          { name: "1920s", slug: "costumes-themed-1920s" },
          { name: "Disco / 70s", slug: "costumes-themed-disco" },
          { name: "80s", slug: "costumes-themed-80s" },
          { name: "90s", slug: "costumes-themed-90s" },
          { name: "Masquerade", slug: "costumes-themed-masquerade" },
          { name: "Western", slug: "costumes-themed-western" },
        ],
      },
      {
        name: "Costume Accessories",
        slug: "costume-accessories",
        children: [
          { name: "FX Makeup", slug: "costume-accessories-fx-makeup" },
          { name: "Hats", slug: "costume-accessories-hats" },
          { name: "Makeup", slug: "costume-accessories-makeup" },
          { name: "Masks", slug: "costume-accessories-masks" },
          { name: "Prop Weapons", slug: "costume-accessories-weapons" },
          { name: "Wigs", slug: "costume-accessories-wigs" },
        ],
      },
    ],
  },
  {
    name: "Balloons",
    slug: "balloons",
    description: "Latex, mylar, bouquets, and everything to inflate them.",
    children: [
      {
        name: "Latex",
        slug: "balloons-latex",
        children: [
          { name: "5 inch", slug: "balloons-latex-5in" },
          { name: "11 inch", slug: "balloons-latex-11in" },
          { name: "17 inch", slug: "balloons-latex-17in" },
          { name: "24 inch", slug: "balloons-latex-24in" },
          { name: "36 inch", slug: "balloons-latex-36in" },
          { name: "260Q (Twisting)", slug: "balloons-latex-260q" },
        ],
      },
      {
        name: "Mylar / Foil",
        slug: "balloons-mylar",
        children: [
          { name: "Standard", slug: "balloons-mylar-standard" },
          { name: "Super Shape", slug: "balloons-mylar-super-shape" },
          { name: "Jumbo", slug: "balloons-mylar-jumbo" },
          { name: "Jumbo Plus", slug: "balloons-mylar-jumbo-plus" },
          { name: "Number Balloons", slug: "balloons-mylar-numbers" },
          { name: "Letter Balloons", slug: "balloons-mylar-letters" },
          { name: "Airloonz / Airwalker", slug: "balloons-mylar-airloonz" },
        ],
      },
      {
        name: "Shapes",
        slug: "balloons-shapes",
        children: [
          { name: "Heart", slug: "balloons-shapes-heart" },
          { name: "Round", slug: "balloons-shapes-round" },
          { name: "Star", slug: "balloons-shapes-star" },
        ],
      },
      { name: "Bouquets", slug: "balloons-bouquets" },
      {
        name: "Accessories",
        slug: "balloons-accessories",
        children: [
          { name: "Balloon Kits", slug: "balloons-accessories-kits" },
          { name: "Helium", slug: "balloons-accessories-helium" },
          { name: "Hi-Float", slug: "balloons-accessories-hi-float" },
          { name: "Ribbon", slug: "balloons-accessories-ribbon" },
          { name: "Pumps & Inflators", slug: "balloons-accessories-pumps" },
          { name: "Weights", slug: "balloons-accessories-weights" },
          { name: "Tassels", slug: "balloons-accessories-tassels" },
          { name: "Specialty", slug: "balloons-accessories-specialty" },
        ],
      },
    ],
  },
  {
    name: "Birthdays",
    slug: "birthdays",
    description: "Character themes and milestone birthday party supplies.",
    children: [
      {
        name: "Milestone Birthdays",
        slug: "birthdays-milestones",
        children: [
          { name: "16th", slug: "birthdays-milestones-16th" },
          { name: "18th", slug: "birthdays-milestones-18th" },
          { name: "21st", slug: "birthdays-milestones-21st" },
          { name: "30th", slug: "birthdays-milestones-30th" },
          { name: "40th", slug: "birthdays-milestones-40th" },
          { name: "50th", slug: "birthdays-milestones-50th" },
          { name: "60th", slug: "birthdays-milestones-60th" },
          { name: "70th", slug: "birthdays-milestones-70th" },
          { name: "80th", slug: "birthdays-milestones-80th" },
          { name: "90th", slug: "birthdays-milestones-90th" },
          { name: "100th", slug: "birthdays-milestones-100th" },
        ],
      },
      {
        name: "Character Themes",
        slug: "birthdays-characters",
        children: [
          { name: "Avengers", slug: "birthdays-avengers" },
          { name: "Baby Shark", slug: "birthdays-baby-shark" },
          { name: "Barbie", slug: "birthdays-barbie" },
          { name: "Batman", slug: "birthdays-batman" },
          { name: "Bluey", slug: "birthdays-bluey" },
          { name: "Cars", slug: "birthdays-cars" },
          { name: "Cocomelon", slug: "birthdays-cocomelon" },
          { name: "Disney Princess", slug: "birthdays-disney-princess" },
          { name: "Encanto", slug: "birthdays-encanto" },
          { name: "Frozen", slug: "birthdays-frozen" },
          { name: "Harry Potter", slug: "birthdays-harry-potter" },
          { name: "Hello Kitty", slug: "birthdays-hello-kitty" },
          { name: "Jurassic World", slug: "birthdays-jurassic-world" },
          { name: "Justice League", slug: "birthdays-justice-league" },
          { name: "Lilo & Stitch", slug: "birthdays-lilo-stitch" },
          { name: "Mario", slug: "birthdays-mario" },
          { name: "Mickey Mouse", slug: "birthdays-mickey-mouse" },
          { name: "Minnie Mouse", slug: "birthdays-minnie-mouse" },
          { name: "Minecraft", slug: "birthdays-minecraft" },
          { name: "Minions", slug: "birthdays-minions" },
          { name: "Paw Patrol", slug: "birthdays-paw-patrol" },
          { name: "Pokemon", slug: "birthdays-pokemon" },
          { name: "Roblox", slug: "birthdays-roblox" },
          { name: "Sesame Street", slug: "birthdays-sesame-street" },
          { name: "Sonic", slug: "birthdays-sonic" },
          { name: "Spider-Man", slug: "birthdays-spider-man" },
          { name: "SpongeBob", slug: "birthdays-spongebob" },
          { name: "Star Wars", slug: "birthdays-star-wars" },
          { name: "TMNT", slug: "birthdays-tmnt" },
          { name: "Toy Story", slug: "birthdays-toy-story" },
          { name: "Trolls", slug: "birthdays-trolls" },
          { name: "Winnie the Pooh", slug: "birthdays-winnie-the-pooh" },
        ],
      },
      {
        name: "Generic Themes",
        slug: "birthdays-generic-themes",
        children: [
          { name: "Building Blocks", slug: "birthdays-building-blocks" },
          { name: "Construction", slug: "birthdays-construction" },
          { name: "Game On", slug: "birthdays-game-on" },
          { name: "Generic", slug: "birthdays-generic" },
          { name: "Mermaid", slug: "birthdays-mermaid" },
          { name: "Monster Truck", slug: "birthdays-monster-truck" },
          { name: "Pirate", slug: "birthdays-pirate" },
          { name: "Shark", slug: "birthdays-shark" },
          { name: "Sweet Treat", slug: "birthdays-sweet-treat" },
          { name: "Tea Party", slug: "birthdays-tea-party" },
          { name: "Unicorn", slug: "birthdays-unicorn" },
        ],
      },
    ],
  },
  {
    name: "Themes & Occasions",
    slug: "themes",
    description: "Themed decor and supplies for every occasion.",
    children: [
      { name: "Baby Shower", slug: "themes-baby-shower" },
      { name: "Bachelorette", slug: "themes-bachelorette" },
      {
        name: "Sports",
        slug: "themes-sports",
        children: [
          { name: "Baseball", slug: "themes-sports-baseball" },
          { name: "Basketball", slug: "themes-sports-basketball" },
          { name: "Fishing", slug: "themes-sports-fishing" },
          { name: "Football", slug: "themes-sports-football" },
          { name: "Golf", slug: "themes-sports-golf" },
          { name: "Hockey", slug: "themes-sports-hockey" },
          { name: "Soccer", slug: "themes-sports-soccer" },
          { name: "Softball", slug: "themes-sports-softball" },
        ],
      },
      {
        name: "Decades",
        slug: "themes-decades",
        children: [
          { name: "20s", slug: "themes-decades-20s" },
          { name: "70s", slug: "themes-decades-70s" },
          { name: "80s", slug: "themes-decades-80s" },
          { name: "90s", slug: "themes-decades-90s" },
        ],
      },
      {
        name: "Graduation",
        slug: "themes-graduation",
        description: "Caps, leis, balloons, and decor for grads.",
        children: [
          { name: "Generic", slug: "themes-graduation-generic" },
          {
            name: "College",
            slug: "themes-graduation-college",
            children: [
              { name: "FSU", slug: "themes-graduation-fsu" },
              { name: "HCC", slug: "themes-graduation-hcc" },
              { name: "UCF", slug: "themes-graduation-ucf" },
              { name: "UF", slug: "themes-graduation-uf" },
              { name: "USF", slug: "themes-graduation-usf" },
              { name: "UT", slug: "themes-graduation-ut" },
            ],
          },
          {
            name: "High School",
            slug: "themes-graduation-high-school",
            children: [
              { name: "Armwood", slug: "themes-graduation-armwood" },
              { name: "Bell Creek Academy", slug: "themes-graduation-bell-creek" },
              { name: "Bloomingdale", slug: "themes-graduation-bloomingdale" },
              { name: "Brandon", slug: "themes-graduation-brandon" },
              { name: "Durant", slug: "themes-graduation-durant" },
              { name: "Eastbay", slug: "themes-graduation-eastbay" },
              { name: "Newsome", slug: "themes-graduation-newsome" },
              { name: "Riverview", slug: "themes-graduation-riverview" },
              { name: "Spoto", slug: "themes-graduation-spoto" },
              { name: "Strawberry Crest", slug: "themes-graduation-strawberry-crest" },
            ],
          },
        ],
      },
      {
        name: "Military",
        slug: "themes-military",
        children: [
          { name: "Air Force", slug: "themes-military-air-force" },
          { name: "Army", slug: "themes-military-army" },
          { name: "Coast Guard", slug: "themes-military-coast-guard" },
          { name: "Marines", slug: "themes-military-marines" },
          { name: "Navy", slug: "themes-military-navy" },
        ],
      },
      { name: "Breast Cancer Awareness", slug: "themes-breast-cancer" },
      { name: "Casino", slug: "themes-casino" },
      { name: "Dr. Seuss", slug: "themes-dr-seuss" },
      { name: "Fiesta", slug: "themes-fiesta" },
      { name: "Gasparilla", slug: "themes-gasparilla" },
      { name: "Hawaiian / Luau", slug: "themes-hawaiian" },
      { name: "Kentucky Derby", slug: "themes-kentucky-derby" },
      { name: "Mardi Gras", slug: "themes-mardi-gras" },
      { name: "Oktoberfest", slug: "themes-oktoberfest" },
      { name: "Patriotic", slug: "themes-patriotic" },
      { name: "Pride", slug: "themes-pride" },
      { name: "Retirement", slug: "themes-retirement" },
      { name: "Rock n Roll", slug: "themes-rock-n-roll" },
      { name: "Welcome Home", slug: "themes-welcome-home" },
    ],
  },
  {
    name: "Seasonal",
    slug: "seasonal",
    description: "Holiday decor and supplies, all year long.",
    children: [
      { name: "Christmas", slug: "seasonal-christmas" },
      { name: "Easter", slug: "seasonal-easter" },
      { name: "Fall", slug: "seasonal-fall" },
      { name: "Father's Day", slug: "seasonal-fathers-day" },
      { name: "Halloween", slug: "seasonal-halloween" },
      { name: "Hanukkah", slug: "seasonal-hanukkah" },
      { name: "June 10th", slug: "seasonal-june-10th" },
      { name: "Kwanzaa", slug: "seasonal-kwanzaa" },
      { name: "Mother's Day", slug: "seasonal-mothers-day" },
      { name: "New Year's", slug: "seasonal-new-years" },
      { name: "St. Patrick's Day", slug: "seasonal-st-patricks-day" },
      { name: "Thanksgiving", slug: "seasonal-thanksgiving" },
      { name: "Valentine's Day", slug: "seasonal-valentines-day" },
    ],
  },
  {
    name: "Party Supplies",
    slug: "party-supplies",
    description: "Plates, napkins, favors, decor, and everything in between.",
    children: [
      { name: "Beads", slug: "party-supplies-beads" },
      { name: "Buttons", slug: "party-supplies-buttons" },
      { name: "Candles", slug: "party-supplies-candles" },
      { name: "Candy", slug: "party-supplies-candy" },
      { name: "Catering", slug: "party-supplies-catering" },
      { name: "Curtains", slug: "party-supplies-curtains" },
      { name: "Favor Bags", slug: "party-supplies-favor-bags" },
      { name: "Gift Bags", slug: "party-supplies-gift-bags" },
      { name: "Hair Spray", slug: "party-supplies-hair-spray" },
      { name: "Paper Shred", slug: "party-supplies-paper-shred" },
      { name: "Party Favors", slug: "party-supplies-party-favors" },
      { name: "Piñatas", slug: "party-supplies-pinatas" },
      { name: "Puff Balls", slug: "party-supplies-puff-balls" },
      { name: "Sashes", slug: "party-supplies-sashes" },
      { name: "Silly String", slug: "party-supplies-silly-string" },
      { name: "Streamers", slug: "party-supplies-streamers" },
      { name: "Tiaras & Crowns", slug: "party-supplies-tiaras" },
      { name: "Tissue Paper", slug: "party-supplies-tissue-paper" },
      { name: "Wrapping Paper", slug: "party-supplies-wrapping-paper" },
    ],
  },
  {
    name: "Shop by Color",
    slug: "colors",
    description: "Find everything in your party's color palette.",
    children: [
      { name: "Bermuda Blue", slug: "colors-bermuda-blue" },
      { name: "Black", slug: "colors-black" },
      { name: "Burgundy", slug: "colors-burgundy" },
      { name: "Candy Pink", slug: "colors-candy-pink" },
      { name: "Clear", slug: "colors-clear" },
      { name: "Cobalt Blue", slug: "colors-cobalt-blue" },
      { name: "Coral", slug: "colors-coral" },
      { name: "Gold", slug: "colors-gold" },
      { name: "Green", slug: "colors-green" },
      { name: "Ivory", slug: "colors-ivory" },
      { name: "Lavender", slug: "colors-lavender" },
      { name: "Lime", slug: "colors-lime" },
      { name: "Magenta", slug: "colors-magenta" },
      { name: "Mint", slug: "colors-mint" },
      { name: "Navy", slug: "colors-navy" },
      { name: "Orange", slug: "colors-orange" },
      { name: "Pastel Blue", slug: "colors-pastel-blue" },
      { name: "Pink", slug: "colors-pink" },
      { name: "Purple", slug: "colors-purple" },
      { name: "Red", slug: "colors-red" },
      { name: "Rose Gold", slug: "colors-rose-gold" },
      { name: "School Bus Yellow", slug: "colors-school-bus-yellow" },
      { name: "Silver", slug: "colors-silver" },
      { name: "Teal", slug: "colors-teal" },
      { name: "White", slug: "colors-white" },
      { name: "Yellow", slug: "colors-yellow" },
    ],
  },
  {
    name: "Custom Printing",
    slug: "custom-printing",
    description: "Personalized banners, balloons, and party prints.",
  },
];

/* ----------------------------- Lookup helpers ----------------------------- */

/** Flatten the tree to a slug-keyed map for O(1) lookups. */
export const CATEGORY_BY_SLUG: Record<string, CategoryNode> = (() => {
  const map: Record<string, CategoryNode> = {};
  const walk = (nodes: CategoryNode[]) => {
    for (const n of nodes) {
      map[n.slug] = n;
      if (n.children) walk(n.children);
    }
  };
  walk(CATEGORIES);
  return map;
})();

/** Find a node by slug anywhere in the tree. */
export const findCategory = (slug: string): CategoryNode | undefined =>
  CATEGORY_BY_SLUG[slug];

/** Build the breadcrumb path (root → ... → target) for a given slug. */
export const getCategoryPath = (slug: string): CategoryNode[] => {
  const path: CategoryNode[] = [];
  const walk = (nodes: CategoryNode[], trail: CategoryNode[]): boolean => {
    for (const n of nodes) {
      const next = [...trail, n];
      if (n.slug === slug) {
        path.push(...next);
        return true;
      }
      if (n.children && walk(n.children, next)) return true;
    }
    return false;
  };
  walk(CATEGORIES, []);
  return path;
};

/** URL helper — keep all category links going through this one place. */
export const categoryHref = (slug: string) => `/category/${slug}`;