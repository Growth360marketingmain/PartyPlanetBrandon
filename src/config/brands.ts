export type Brand = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  /** Multi-line story shown on the brand landing page. */
  story: string[];
  /** Tailwind gradient classes used for the logo tile + hero accent. */
  accent: string;
  /** Two-letter monogram used in the logo tile. */
  monogram: string;
  /** First-letter index used by the directory A–Z grouping. */
  letter: string;
  featured?: boolean;
  exclusive?: boolean;
  /** Free-text categories used for filtering on /brands. */
  categories: string[];
};

const make = (b: Omit<Brand, "letter" | "monogram">): Brand => ({
  ...b,
  letter: b.name[0].toUpperCase(),
  monogram: b.name
    .replace(/[^a-zA-Z ]/g, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase(),
});

export const BRANDS: Brand[] = [
  make({
    slug: "party-planet",
    name: "Party Planet",
    tagline: "Our house brand — premium quality, playful prices.",
    description:
      "Designed in-studio and made for real celebrations: vibrant balloons, decor sets, and party essentials.",
    story: [
      "Party Planet is our house label, designed in-studio and tested at hundreds of real-world events every season.",
      "We obsess over the details — the snap of a perfect ribbon, the saturation of a balloon under summer light, the way a tablescape photographs at golden hour.",
      "Every product is engineered for color, longevity, and ease, so you can focus on the people you're celebrating.",
    ],
    accent: "from-logo-red to-logo-orange",
    featured: true,
    exclusive: true,
    categories: ["Balloons", "Decor", "Tableware"],
  }),
  make({
    slug: "rubies",
    name: "Rubie's",
    tagline: "World's largest costume designer & manufacturer.",
    description:
      "Officially licensed costumes for every era, character, and age — from infants to adults.",
    story: [
      "Founded in 1951 in Queens, NY, Rubie's has grown into the world's largest designer of costumes — supplying licensed character looks for film, TV, and Halloween.",
      "Their range covers every era, character, and age group, with construction made to survive years of dress-up.",
    ],
    accent: "from-logo-red to-logo-purple",
    featured: true,
    categories: ["Costumes", "Accessories"],
  }),
  make({
    slug: "disguise",
    name: "Disguise",
    tagline: "Officially licensed character costumes.",
    description: "The leading designer of licensed Disney, Marvel, and Pixar dress-up.",
    story: [
      "Disguise is the official design partner for Disney, Marvel, Pixar, and Nickelodeon costumes — bringing the most-loved characters to life with screen-accurate detail.",
    ],
    accent: "from-logo-blue to-logo-purple",
    featured: true,
    categories: ["Costumes", "Kids"],
  }),
  make({
    slug: "anagram",
    name: "Anagram",
    tagline: "The original foil balloon, since 1976.",
    description: "Premium foil balloons trusted by florists and event pros worldwide.",
    story: [
      "Anagram invented the foil balloon category in 1976 and has remained the standard for shape, durability, and float-time ever since.",
      "Every Anagram balloon is sealed under microscope-grade quality control — so what you order is what your guests see, days later.",
    ],
    accent: "from-logo-blue to-sage",
    featured: true,
    categories: ["Balloons", "Foil"],
  }),
  make({
    slug: "qualatex",
    name: "Qualatex",
    tagline: "The very best balloons in the world.™",
    description: "Industry-standard latex balloons used by professional decorators.",
    story: [
      "Qualatex sets the bar for latex balloons — handmade in the USA from 100% natural, biodegradable rubber, with a color range no other manufacturer matches.",
    ],
    accent: "from-logo-green to-sage",
    categories: ["Balloons", "Latex", "Eco"],
  }),
  make({
    slug: "california-costumes",
    name: "California Costumes",
    tagline: "Designed in California, dressed for impact.",
    description: "Adult costumes with a stylized, fashion-forward edge.",
    story: [
      "California Costumes brings runway-influenced silhouettes to dress-up — premium fabrics, tailored fits, and bolder palettes than the average rack costume.",
    ],
    accent: "from-logo-orange to-logo-yellow",
    categories: ["Costumes", "Adults"],
  }),
  make({
    slug: "smiffys",
    name: "Smiffys",
    tagline: "UK heritage, global dress-up.",
    description: "Five generations of costume craft from the UK.",
    story: [
      "Family-run since 1894, Smiffys designs costumes and accessories beloved across Europe — known for theme nights, panto, and their iconic decade collections.",
    ],
    accent: "from-logo-purple to-logo-red",
    categories: ["Costumes", "Accessories"],
  }),
  make({
    slug: "incharacter",
    name: "InCharacter",
    tagline: "Theatrical-grade costumes for every age.",
    description: "Premium fabrics, screen-accurate detail, and family sizing.",
    story: [
      "InCharacter is a costume house dedicated to theatrical-grade construction — premium fabrics, finished seams, and matched family sizing so the whole crew can dress as one.",
    ],
    accent: "from-sage to-logo-blue",
    categories: ["Costumes", "Family"],
  }),
  make({
    slug: "funflate",
    name: "FunFlate",
    tagline: "Over-the-top inflatables for instant laughs.",
    description: "Inflatable T-Rexes, sumos, unicorns and more — guaranteed photo gold.",
    story: [
      "FunFlate makes the iconic blow-up costumes you see all over social — built tough, with quiet fans and reinforced seams that survive the whole party.",
    ],
    accent: "from-logo-yellow to-logo-orange",
    categories: ["Costumes", "Inflatable"],
  }),
  make({
    slug: "littlefete",
    name: "LittleFête",
    tagline: "Everything for the under-7 set.",
    description: "Birthday kits, themed tableware, and tiny party favours.",
    story: [
      "LittleFête designs everything you need for a kid's party in one beautifully coordinated kit — themed tableware, decor, favours, and gentle activities.",
    ],
    accent: "from-logo-yellow to-sage",
    categories: ["Kids", "Tableware", "Decor"],
  }),
  make({
    slug: "hopster",
    name: "Hopster",
    tagline: "Plush characters that go everywhere.",
    description: "Award-winning soft toys made from recycled materials.",
    story: [
      "Hopster's plush characters are made from recycled PET and organic cotton — soft, hypoallergenic, and built to be a kid's best friend for years.",
    ],
    accent: "from-sage to-logo-green",
    categories: ["Plush", "Eco", "Kids"],
  }),
  make({
    slug: "marvel",
    name: "Marvel",
    tagline: "Suit up. The whole roster, every aisle.",
    description: "Officially licensed Marvel costumes, decor, and party kits.",
    story: [
      "Officially licensed Marvel character costumes, party decor, and themed tableware — for every Avenger in the family.",
    ],
    accent: "from-logo-red to-logo-yellow",
    categories: ["Costumes", "Licensed"],
  }),
  make({
    slug: "dc",
    name: "DC",
    tagline: "Heroes, villains, and everyone in between.",
    description: "Officially licensed DC Comics costumes & accessories.",
    story: [
      "Officially licensed DC Comics costumes and accessories — Batman, Wonder Woman, the Justice League, and more.",
    ],
    accent: "from-logo-blue to-logo-purple",
    categories: ["Costumes", "Licensed"],
  }),
];

export const getBrandBySlug = (slug: string) =>
  BRANDS.find((b) => b.slug === slug);

export const getBrandByName = (name: string) =>
  BRANDS.find((b) => b.name.toLowerCase() === name.toLowerCase());

export const ALL_BRAND_CATEGORIES = Array.from(
  new Set(BRANDS.flatMap((b) => b.categories))
).sort();
