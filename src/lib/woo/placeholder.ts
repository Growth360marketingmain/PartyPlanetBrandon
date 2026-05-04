import type { Category, Product } from "./types";
import { photosFor } from "./photos";

export const CATEGORIES: Category[] = [
  { slug: "balloons", label: "Balloons", emoji: "🎈" },
  { slug: "costumes", label: "Costumes", emoji: "🎭" },
  { slug: "pinatas", label: "Piñatas", emoji: "🪅" },
  { slug: "decorations", label: "Decorations", emoji: "✨" },
  { slug: "tableware", label: "Tableware", emoji: "🍽️" },
  { slug: "gifts", label: "Gifts", emoji: "🎁" },
];

// Legacy emoji generator removed in favor of real Unsplash imagery.

const colorVariants = {
  name: "Color",
  options: [
    { id: "red", label: "Red", swatch: "#e11d48" },
    { id: "blue", label: "Blue", swatch: "#2563eb" },
    { id: "gold", label: "Gold", swatch: "#eab308" },
    { id: "pink", label: "Pink", swatch: "#ec4899" },
    { id: "white", label: "White", swatch: "#ffffff" },
  ],
};
const sizeVariants = {
  name: "Size",
  options: [
    { id: "s", label: "S" },
    { id: "m", label: "M" },
    { id: "l", label: "L" },
    { id: "xl", label: "XL" },
  ],
};

const baseDescription =
  "Bring the celebration to life with this premium party essential. Crafted with high-quality materials, designed to delight, and ready to ship the same day.";

const longDescription =
  "Every detail is dialed in: vivid colors, durable construction, and presentation-ready packaging. Whether you're throwing a backyard birthday or staging a wedding reception, this product is built to make the moment unforgettable. Pairs beautifully with our other party collections.";

const sampleReviews = [
  { id: "r1", author: "Jess M.", rating: 5, date: "2 weeks ago", title: "Loved it!", body: "Looked even better in person. The whole party was talking about it." },
  { id: "r2", author: "Marcus R.", rating: 4, date: "1 month ago", title: "Great value", body: "Solid quality for the price. Would buy again." },
  { id: "r3", author: "Priya S.", rating: 5, date: "3 months ago", title: "Perfect", body: "Shipping was fast and everything arrived in perfect condition." },
];

type Seed = {
  name: string;
  category: string;
  price: number;
  sale?: number;
  rating: number;
  reviews: number;
  emoji: string;
  bg: string;
  isNew?: boolean;
  variants?: ("color" | "size")[];
};

const seeds: Seed[] = [];

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const PRODUCTS: Product[] = seeds.map((s, i) => {
  const cat = CATEGORIES.find((c) => c.slug === s.category)!;
  const variants = s.variants?.map((v) => (v === "color" ? colorVariants : sizeVariants));
  const photos = photosFor(s.category);
  // Stagger which photo is the hero so neighboring products don't all match.
  const order = [i % photos.length, (i + 1) % photos.length, (i + 2) % photos.length];
  const images = order.map((idx) => photos[idx]);
  return {
    id: `prod-${i + 1}`,
    slug: slugify(s.name),
    name: s.name,
    category: s.category,
    categoryLabel: cat.label,
    price: s.price,
    salePrice: s.sale,
    rating: s.rating,
    reviewCount: s.reviews,
    images,
    shortDescription: baseDescription,
    description: `${baseDescription}\n\n${longDescription}`,
    variants,
    inStock: true,
    isNew: s.isNew,
    reviews: sampleReviews,
  };
});

export const findProductBySlug = (slug: string): Product | undefined =>
  PRODUCTS.find((p) => p.slug === slug);

export const findProductById = (id: string): Product | undefined =>
  PRODUCTS.find((p) => p.id === id);