import type { Category, Product } from "./types";

export const CATEGORIES: Category[] = [
  { slug: "balloons", label: "Balloons", emoji: "🎈" },
  { slug: "costumes", label: "Costumes", emoji: "🎭" },
  { slug: "pinatas", label: "Piñatas", emoji: "🪅" },
  { slug: "decorations", label: "Decorations", emoji: "✨" },
  { slug: "tableware", label: "Tableware", emoji: "🍽️" },
  { slug: "gifts", label: "Gifts", emoji: "🎁" },
];

const img = (emoji: string, bg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'><rect width='400' height='400' fill='${bg}'/><text x='50%' y='54%' font-size='220' text-anchor='middle' dominant-baseline='middle'>${emoji}</text></svg>`,
  )}`;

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

const seeds: Seed[] = [
  // Balloons
  { name: "Dusk Blue Sempertex Balloons (50ct)", category: "balloons", price: 24.99, sale: 18.99, rating: 4.8, reviews: 142, emoji: "🎈", bg: "#dbeafe", variants: ["color"] },
  { name: "Eucalyptus Latex Balloon Pack", category: "balloons", price: 19.99, rating: 4.6, reviews: 88, emoji: "🎈", bg: "#dcfce7", variants: ["color"] },
  { name: "Hot Pink Helium Balloon Bouquet", category: "balloons", price: 34.99, sale: 27.99, rating: 4.9, reviews: 210, emoji: "🎈", bg: "#fce7f3", isNew: true, variants: ["color"] },
  { name: "Imperial Red Foil Balloon Set", category: "balloons", price: 22.99, rating: 4.5, reviews: 64, emoji: "🎈", bg: "#fee2e2", variants: ["color"] },
  // Costumes
  { name: "Classic Witch Costume", category: "costumes", price: 39.99, sale: 29.99, rating: 4.7, reviews: 95, emoji: "🎭", bg: "#ede9fe", variants: ["size"] },
  { name: "Superhero Cape Set", category: "costumes", price: 24.99, rating: 4.6, reviews: 132, emoji: "🦸", bg: "#fef3c7", variants: ["size", "color"] },
  { name: "Princess Dress", category: "costumes", price: 49.99, rating: 4.8, reviews: 76, emoji: "👑", bg: "#fce7f3", isNew: true, variants: ["size", "color"] },
  { name: "Dinosaur Onesie", category: "costumes", price: 34.99, sale: 24.99, rating: 4.9, reviews: 201, emoji: "🦖", bg: "#dcfce7", variants: ["size"] },
  // Piñatas
  { name: "Number Piñata", category: "pinatas", price: 29.99, rating: 4.4, reviews: 41, emoji: "🪅", bg: "#fde68a", variants: ["color"] },
  { name: "Unicorn Piñata", category: "pinatas", price: 34.99, sale: 27.99, rating: 4.9, reviews: 188, emoji: "🦄", bg: "#fce7f3" },
  { name: "Star Piñata", category: "pinatas", price: 26.99, rating: 4.5, reviews: 53, emoji: "⭐", bg: "#fef3c7" },
  { name: "Donkey Piñata", category: "pinatas", price: 31.99, rating: 4.6, reviews: 67, emoji: "🪅", bg: "#fed7aa", isNew: true },
  // Decorations
  { name: "Gold Foil Streamer Pack", category: "decorations", price: 14.99, rating: 4.7, reviews: 119, emoji: "🎊", bg: "#fef3c7", variants: ["color"] },
  { name: "LED Fairy Light Curtain", category: "decorations", price: 27.99, sale: 19.99, rating: 4.8, reviews: 244, emoji: "✨", bg: "#fef9c3", isNew: true },
  { name: "Hanging Honeycomb Set", category: "decorations", price: 18.99, rating: 4.5, reviews: 56, emoji: "🍯", bg: "#fed7aa", variants: ["color"] },
  { name: "Confetti Cannon Trio", category: "decorations", price: 16.99, rating: 4.6, reviews: 89, emoji: "🎉", bg: "#fce7f3" },
  // Tableware
  { name: "Rainbow Paper Plate Set (24)", category: "tableware", price: 12.99, rating: 4.4, reviews: 71, emoji: "🍽️", bg: "#dbeafe", variants: ["color"] },
  { name: "Eco Bamboo Cutlery Pack", category: "tableware", price: 15.99, sale: 11.99, rating: 4.7, reviews: 132, emoji: "🥢", bg: "#dcfce7", isNew: true },
  { name: "Themed Napkin Bundle", category: "tableware", price: 9.99, rating: 4.5, reviews: 48, emoji: "🧻", bg: "#fef3c7", variants: ["color"] },
  { name: "Premium Acrylic Cup Set", category: "tableware", price: 19.99, rating: 4.6, reviews: 64, emoji: "🥂", bg: "#e0e7ff" },
  // Gifts
  { name: "Party Planet Gift Card", category: "gifts", price: 25, rating: 5.0, reviews: 312, emoji: "🎁", bg: "#fce7f3" },
  { name: "Birthday Surprise Box", category: "gifts", price: 49.99, sale: 39.99, rating: 4.8, reviews: 156, emoji: "🎁", bg: "#fef3c7", isNew: true },
  { name: "Custom Celebration Bouquet", category: "gifts", price: 59.99, rating: 4.9, reviews: 87, emoji: "💐", bg: "#fce7f3" },
  { name: "Thank-You Treat Kit", category: "gifts", price: 22.99, rating: 4.6, reviews: 41, emoji: "🍫", bg: "#fed7aa" },
];

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const PRODUCTS: Product[] = seeds.map((s, i) => {
  const cat = CATEGORIES.find((c) => c.slug === s.category)!;
  const variants = s.variants?.map((v) => (v === "color" ? colorVariants : sizeVariants));
  const heroImg = img(s.emoji, s.bg);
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
    images: [heroImg, img(s.emoji, "#ffffff"), img(cat.emoji, s.bg)],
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