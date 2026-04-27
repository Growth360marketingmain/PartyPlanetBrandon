/**
 * Rich product catalog used by the Product Detail Page.
 *
 * This complements `mockProducts.ts` (which powers the category listing).
 * Each product here uses a slug-based id so it maps cleanly to a future
 * WooCommerce sync (`/product/:slug`).
 *
 * Replace `getProductBySlug` with a real fetch when WooCommerce is wired in.
 */

export type VariantOption = {
  /** Group name, e.g. "Size", "Color". */
  group: string;
  /** Selectable values within the group. */
  values: string[];
  /** Optional swatch hex per value (for color groups). */
  swatches?: Record<string, string>;
};

export type ProductReview = {
  id: string;
  author: string;
  rating: number; // 1..5
  title: string;
  body: string;
  date: string; // ISO
  verified?: boolean;
};

export type CatalogProduct = {
  slug: string;
  name: string;
  brand?: string;
  sku: string;
  price: number;
  compareAtPrice?: number;
  currency: "USD";
  rating: number; // 0..5
  reviewCount: number;
  inStock: boolean;
  lowStock?: boolean;
  shortDescription: string;
  description: string; // long form, supports \n paragraphs
  highlights: string[];
  specs: { label: string; value: string }[];
  images: { src: string; alt: string }[];
  variants?: VariantOption[];
  categories: string[]; // category slugs
  tags?: string[];
  reviews: ProductReview[];
  /** Slugs of related products for cross-sell. */
  relatedSlugs?: string[];
};

const ph = "/placeholder.svg";

const sampleReviews = (seed: string): ProductReview[] => [
  {
    id: `${seed}-r1`,
    author: "Jamie L.",
    rating: 5,
    title: "Exactly as pictured",
    body: "Great quality and arrived quickly. Everyone at the party loved it!",
    date: "2026-03-14",
    verified: true,
  },
  {
    id: `${seed}-r2`,
    author: "Morgan K.",
    rating: 4,
    title: "Good value",
    body: "Solid for the price. Sizing ran a touch large for me, sized down on the second order.",
    date: "2026-02-02",
    verified: true,
  },
  {
    id: `${seed}-r3`,
    author: "Sam P.",
    rating: 5,
    title: "Perfect",
    body: "The colors are vibrant and it held up through the whole night. Would buy again.",
    date: "2026-01-21",
  },
];

const PRODUCTS: CatalogProduct[] = [
  {
    slug: "classic-witch-costume",
    name: "Classic Witch Costume",
    brand: "Party Planet",
    sku: "PP-WTC-001",
    price: 29.99,
    compareAtPrice: 39.99,
    currency: "USD",
    rating: 4.6,
    reviewCount: 184,
    inStock: true,
    lowStock: true,
    shortDescription:
      "A timeless pointed-hat witch costume with flowing sleeves and a draped cape — Halloween-ready in seconds.",
    description:
      "Step into Halloween with our Classic Witch Costume — a wardrobe staple reimagined with premium fabrics and a flattering cut.\n\nThe full-length dress features bell sleeves, a tailored bodice, and a soft mesh overlay that catches the light beautifully. Pair with the included pointed hat and statement belt for a head-to-toe look that photographs perfectly.\n\nDesigned for movement, designed to last — pack it away and bring it back year after year.",
    highlights: [
      "Includes dress, hat, and belt",
      "Soft-touch polyester with mesh overlay",
      "Adjustable belt fits a range of waists",
      "Machine washable on cold",
    ],
    specs: [
      { label: "Material", value: "95% polyester, 5% elastane" },
      { label: "Care", value: "Machine wash cold, hang dry" },
      { label: "Pieces included", value: "Dress, hat, belt" },
      { label: "Country of origin", value: "Imported" },
    ],
    images: [
      { src: ph, alt: "Classic Witch Costume — front view" },
      { src: ph, alt: "Classic Witch Costume — back view" },
      { src: ph, alt: "Classic Witch Costume — detail" },
      { src: ph, alt: "Classic Witch Costume — styled" },
    ],
    variants: [
      { group: "Size", values: ["XS", "S", "M", "L", "XL"] },
      {
        group: "Color",
        values: ["Midnight Black", "Deep Plum"],
        swatches: { "Midnight Black": "#1a1a1a", "Deep Plum": "#4b1e3a" },
      },
    ],
    categories: ["costumes", "costumes-womens", "costumes-womens-fantasy"],
    tags: ["Women", "Halloween"],
    reviews: sampleReviews("witch"),
    relatedSlugs: ["plus-size-witch-costume", "vampire-cape-adult", "wonder-woman-adult-costume"],
  },
  {
    slug: "plus-size-witch-costume",
    name: "Plus-Size Witch Costume",
    brand: "Party Planet",
    sku: "PP-WTC-002",
    price: 39.99,
    compareAtPrice: 49.99,
    currency: "USD",
    rating: 4.7,
    reviewCount: 96,
    inStock: true,
    shortDescription:
      "Inclusive sizing meets classic Halloween style — flattering A-line silhouette with a comfortable stretch waist.",
    description:
      "Our Plus-Size Witch Costume is engineered for fit-first comfort without sacrificing the drama. The A-line skirt skims rather than clings, and the stretch panel at the waist moves with you all night.\n\nA smart pick whether you're trick-or-treating with the kids or hitting the costume party scene.",
    highlights: ["Inclusive sizing 1X–4X", "Hidden stretch waist panel", "Includes hat and dress", "Reinforced seams"],
    specs: [
      { label: "Material", value: "92% polyester, 8% spandex" },
      { label: "Care", value: "Machine wash cold" },
      { label: "Pieces included", value: "Dress, hat" },
    ],
    images: [
      { src: ph, alt: "Plus-Size Witch Costume — front" },
      { src: ph, alt: "Plus-Size Witch Costume — side" },
      { src: ph, alt: "Plus-Size Witch Costume — detail" },
    ],
    variants: [{ group: "Size", values: ["1X", "2X", "3X", "4X"] }],
    categories: ["costumes", "costumes-womens", "costumes-womens-plus-size"],
    tags: ["Women", "Plus Size", "Halloween"],
    reviews: sampleReviews("plus-witch"),
    relatedSlugs: ["classic-witch-costume", "wonder-woman-adult-costume"],
  },
  {
    slug: "inflatable-t-rex-costume",
    name: "Inflatable T-Rex Costume",
    brand: "Party Planet",
    sku: "PP-INF-010",
    price: 49.99,
    compareAtPrice: 59.99,
    currency: "USD",
    rating: 4.8,
    reviewCount: 412,
    inStock: true,
    shortDescription: "The viral inflatable T-Rex — battery-powered fan, instant hilarity, one-size-fits-most.",
    description:
      "A guaranteed crowd-pleaser. Step in, zip up, flip the fan switch, and become a 7-foot-tall dinosaur in 30 seconds. Battery pack tucks neatly at the waist.\n\nGreat for parties, parades, sporting events, or surprising the kids on a Tuesday.",
    highlights: [
      "Inflates in ~30 seconds",
      "Battery-powered fan included (4× AA, not included)",
      "Hand-grip claws keep arms in place",
      "Clear viewing window",
    ],
    specs: [
      { label: "Material", value: "Lightweight ripstop polyester" },
      { label: "Battery", value: "4× AA (sold separately)" },
      { label: "Run time", value: "Up to 6 hours" },
    ],
    images: [
      { src: ph, alt: "Inflatable T-Rex Costume — full" },
      { src: ph, alt: "Inflatable T-Rex Costume — close up" },
      { src: ph, alt: "Inflatable T-Rex Costume — back" },
    ],
    variants: [{ group: "Size", values: ["Adult One-Size", "Kids One-Size"] }],
    categories: ["costumes", "costumes-mens", "costumes-funny", "costumes-funny-inflatable"],
    tags: ["Unisex", "Halloween", "Funny"],
    reviews: sampleReviews("trex"),
    relatedSlugs: ["kids-dinosaur-onesie", "vampire-cape-adult"],
  },
  {
    slug: "kids-dinosaur-onesie",
    name: "Kids Dinosaur Onesie",
    brand: "Party Planet",
    sku: "PP-KDS-022",
    price: 32.99,
    currency: "USD",
    rating: 4.5,
    reviewCount: 73,
    inStock: true,
    shortDescription: "Cozy fleece dino onesie with a hood, tail, and spike-row down the back.",
    description:
      "Movie nights, sleepovers, costume parties — this onesie does it all. Soft brushed fleece keeps little dinos warm; non-slip footpads keep them upright.",
    highlights: ["Soft fleece interior", "Non-slip foot grips", "Roomy hood with tail and spikes", "Easy-in front zip"],
    specs: [
      { label: "Material", value: "100% polyester fleece" },
      { label: "Sizes", value: "3T – 12Y" },
      { label: "Care", value: "Machine wash cold, tumble dry low" },
    ],
    images: [
      { src: ph, alt: "Kids Dinosaur Onesie — front" },
      { src: ph, alt: "Kids Dinosaur Onesie — back tail" },
      { src: ph, alt: "Kids Dinosaur Onesie — hood" },
    ],
    variants: [
      { group: "Size", values: ["3T", "4T", "5-6Y", "7-8Y", "9-10Y", "11-12Y"] },
      {
        group: "Color",
        values: ["Forest Green", "Volcano Red", "Storm Blue"],
        swatches: { "Forest Green": "#2f6b3a", "Volcano Red": "#a93222", "Storm Blue": "#2a4a7f" },
      },
    ],
    categories: ["costumes", "costumes-kids", "costumes-kids-animals"],
    tags: ["Kids", "Boys", "Girls"],
    reviews: sampleReviews("kids-dino"),
    relatedSlugs: ["toddler-pumpkin-costume", "spider-man-kids-costume", "inflatable-t-rex-costume"],
  },
  {
    slug: "santa-suit-deluxe",
    name: "Santa Suit — Deluxe",
    brand: "Party Planet",
    sku: "PP-XMS-100",
    price: 79.99,
    compareAtPrice: 99.99,
    currency: "USD",
    rating: 4.9,
    reviewCount: 251,
    inStock: true,
    shortDescription: "Velvet-finish Santa suit with plush trim, wide belt, hat, and beard — nine pieces total.",
    description:
      "When Christmas needs to look the part, our Deluxe Santa Suit delivers. A weighty velvet outer, plush faux-fur trim, and a real-feel beard that doesn't itch.\n\nNine pieces, one zip-up garment bag for easy storage between holidays.",
    highlights: ["9-piece set", "Premium velvet & faux-fur trim", "Bagged for storage", "Wide black belt with antique buckle"],
    specs: [
      { label: "Material", value: "Velvet polyester, faux fur" },
      { label: "Pieces", value: "Jacket, pants, hat, belt, beard, wig, gloves, boot covers, glasses" },
    ],
    images: [
      { src: ph, alt: "Deluxe Santa Suit — full" },
      { src: ph, alt: "Deluxe Santa Suit — beard" },
      { src: ph, alt: "Deluxe Santa Suit — belt detail" },
    ],
    variants: [{ group: "Size", values: ["Standard", "XL", "XXL"] }],
    categories: ["costumes", "costumes-mens", "seasonal-christmas"],
    tags: ["Men", "Christmas"],
    reviews: sampleReviews("santa"),
    relatedSlugs: ["vampire-cape-adult", "easter-bunny-costume"],
  },
  {
    slug: "vampire-cape-adult",
    name: "Vampire Cape — Adult",
    brand: "Party Planet",
    sku: "PP-HOR-040",
    price: 19.99,
    currency: "USD",
    rating: 4.4,
    reviewCount: 312,
    inStock: true,
    shortDescription: "A satin-lined high-collar cape — the costume essential that makes any look sinister.",
    description:
      "The original costume hack: throw on the cape and instantly become a vampire. Stand-up collar, satin lining, hidden tie at the neck.",
    highlights: ["Satin-lined for a clean drape", "Hidden tie closure", "Stand-up collar", "One size fits most adults"],
    specs: [
      { label: "Material", value: "Polyester / satin lining" },
      { label: "Length", value: "120 cm / 47 in" },
    ],
    images: [
      { src: ph, alt: "Vampire Cape — front" },
      { src: ph, alt: "Vampire Cape — back drape" },
    ],
    variants: [{ group: "Color", values: ["Black", "Black & Red"], swatches: { Black: "#0c0c0c", "Black & Red": "#7a0d18" } }],
    categories: ["costumes", "costumes-horror", "costumes-horror-vampires"],
    tags: ["Unisex", "Halloween"],
    reviews: sampleReviews("vamp"),
    relatedSlugs: ["classic-witch-costume", "santa-suit-deluxe"],
  },
  {
    slug: "spider-man-kids-costume",
    name: "Spider-Man Kids Costume",
    brand: "Party Planet",
    sku: "PP-SUP-200",
    price: 34.99,
    currency: "USD",
    rating: 4.7,
    reviewCount: 489,
    inStock: true,
    shortDescription: "Officially-styled Spider-Man jumpsuit with mask and built-in muscle padding.",
    description:
      "Your favorite web-slinger, ready for action. Stretchy jumpsuit with subtle muscle padding and a removable mask for safe in-and-out.",
    highlights: ["Stretch jumpsuit", "Built-in muscle chest", "Removable mask", "Officially-styled"],
    specs: [
      { label: "Material", value: "Polyester / spandex blend" },
      { label: "Sizes", value: "XS (3-4) to L (10-12)" },
    ],
    images: [
      { src: ph, alt: "Spider-Man Kids Costume — front" },
      { src: ph, alt: "Spider-Man Kids Costume — back" },
      { src: ph, alt: "Spider-Man Kids Costume — mask" },
    ],
    variants: [{ group: "Size", values: ["XS (3-4)", "S (5-6)", "M (7-8)", "L (10-12)"] }],
    categories: ["costumes", "costumes-kids", "costumes-superheroes", "costumes-superheroes-marvel"],
    tags: ["Kids", "Boys"],
    reviews: sampleReviews("spidey"),
    relatedSlugs: ["kids-dinosaur-onesie", "wonder-woman-adult-costume"],
  },
  {
    slug: "wonder-woman-adult-costume",
    name: "Wonder Woman Adult Costume",
    brand: "Party Planet",
    sku: "PP-SUP-201",
    price: 49.99,
    currency: "USD",
    rating: 4.6,
    reviewCount: 207,
    inStock: true,
    shortDescription: "Bold red-and-blue corseted dress with gold accents — superhero energy in five pieces.",
    description:
      "Channel your inner Amazon. Structured corset bodice, satin skirt with gold trim, plus tiara, cuffs, and belt to complete the look.",
    highlights: ["5-piece set", "Structured corset top", "Includes tiara, cuffs, belt", "True to size"],
    specs: [{ label: "Pieces", value: "Top, skirt, tiara, cuffs, belt" }],
    images: [
      { src: ph, alt: "Wonder Woman Adult Costume — full" },
      { src: ph, alt: "Wonder Woman Adult Costume — accessories" },
    ],
    variants: [{ group: "Size", values: ["S", "M", "L", "XL", "1X", "2X"] }],
    categories: ["costumes", "costumes-womens", "costumes-superheroes", "costumes-superheroes-dc"],
    tags: ["Women"],
    reviews: sampleReviews("ww"),
    relatedSlugs: ["classic-witch-costume", "plus-size-witch-costume"],
  },
];

const SLUG_INDEX: Record<string, CatalogProduct> = Object.fromEntries(
  PRODUCTS.map((p) => [p.slug, p]),
);

export const getProductBySlug = (slug: string): CatalogProduct | undefined =>
  SLUG_INDEX[slug];

export const getAllCatalogProducts = (): CatalogProduct[] => PRODUCTS;

export const getRelatedProducts = (slug: string, limit = 4): CatalogProduct[] => {
  const p = SLUG_INDEX[slug];
  if (!p) return [];
  const related = (p.relatedSlugs ?? [])
    .map((s) => SLUG_INDEX[s])
    .filter(Boolean) as CatalogProduct[];
  if (related.length >= limit) return related.slice(0, limit);
  // Fill from same first category
  const first = p.categories[0];
  const fillers = PRODUCTS.filter((x) => x.slug !== p.slug && x.categories.includes(first) && !related.includes(x));
  return [...related, ...fillers].slice(0, limit);
};

export const formatPrice = (value: number, currency: "USD" = "USD") =>
  new Intl.NumberFormat("en-US", { style: "currency", currency }).format(value);
