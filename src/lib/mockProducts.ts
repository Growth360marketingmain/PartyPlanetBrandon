/**
 * Temporary mock product source for the category landing page.
 *
 * Replace `getProductsForCategory` with a real data fetch (DB / API) when
 * products are added. The shape stays the same so the UI doesn't change.
 *
 * Each product carries:
 *  - categories: slugs from src/config/categories.ts (multi-category)
 *  - tags.{gender,size,season}: filter attributes (multi-tag)
 */

import { PRODUCT_FILTERS } from "@/config/categories";

export type ProductTags = {
  gender?: string[];
  size?: string[];
  season?: string[];
};

export type MockProduct = {
  id: string;
  name: string;
  priceRange: string;
  image: string;
  categories: string[];
  tags: ProductTags;
};

const placeholder = "/placeholder.svg";

/**
 * Hand-seeded sample products that cover several category slugs and a
 * cross-section of filter tags so filtering is visibly meaningful.
 */
const PRODUCTS: MockProduct[] = [
  {
    id: "p1",
    name: "Classic Witch Costume",
    priceRange: "$24.99 – $39.99",
    image: placeholder,
    categories: ["costumes", "costumes-womens", "costumes-womens-fantasy"],
    tags: { gender: ["Women"], size: ["Standard"], season: ["Halloween"] },
  },
  {
    id: "p2",
    name: "Plus-Size Witch Costume",
    priceRange: "$34.99 – $49.99",
    image: placeholder,
    categories: ["costumes", "costumes-womens", "costumes-womens-plus-size", "costumes-womens-fantasy"],
    tags: { gender: ["Women"], size: ["Plus Size"], season: ["Halloween"] },
  },
  {
    id: "p3",
    name: "Inflatable T-Rex Costume",
    priceRange: "$44.99 – $59.99",
    image: placeholder,
    categories: ["costumes", "costumes-mens", "costumes-mens-inflatable", "costumes-funny", "costumes-funny-inflatable"],
    tags: { gender: ["Men", "Unisex"], size: ["One Size"], season: ["Halloween"] },
  },
  {
    id: "p4",
    name: "Kids Dinosaur Onesie",
    priceRange: "$22.99 – $44.99",
    image: placeholder,
    categories: ["costumes", "costumes-kids", "costumes-kids-animals"],
    tags: { gender: ["Kids", "Boys", "Girls"], size: ["Standard"] },
  },
  {
    id: "p5",
    name: "Toddler Pumpkin Costume",
    priceRange: "$18.99 – $26.99",
    image: placeholder,
    categories: ["costumes", "costumes-kids", "costumes-kids-toddlers", "costumes-kids-halloween-classics"],
    tags: { gender: ["Toddlers"], size: ["Standard"], season: ["Halloween", "Fall"] },
  },
  {
    id: "p6",
    name: "Santa Suit — Deluxe",
    priceRange: "$59.99 – $89.99",
    image: placeholder,
    categories: ["costumes", "costumes-mens", "seasonal-christmas"],
    tags: { gender: ["Men"], size: ["Standard", "Plus Size"], season: ["Christmas"] },
  },
  {
    id: "p7",
    name: "Easter Bunny Costume",
    priceRange: "$39.99 – $54.99",
    image: placeholder,
    categories: ["costumes", "seasonal-easter"],
    tags: { gender: ["Unisex"], size: ["One Size"], season: ["Easter"] },
  },
  {
    id: "p8",
    name: "Vampire Cape — Adult",
    priceRange: "$14.99 – $24.99",
    image: placeholder,
    categories: ["costumes", "costumes-horror", "costumes-horror-vampires"],
    tags: { gender: ["Men", "Women", "Unisex"], size: ["One Size"], season: ["Halloween"] },
  },
  {
    id: "p9",
    name: "Spider-Man Kids Costume",
    priceRange: "$29.99 – $44.99",
    image: placeholder,
    categories: ["costumes", "costumes-kids", "costumes-superheroes", "costumes-superheroes-marvel"],
    tags: { gender: ["Kids", "Boys"], size: ["Standard"] },
  },
  {
    id: "p10",
    name: "Wonder Woman Adult Costume",
    priceRange: "$39.99 – $59.99",
    image: placeholder,
    categories: ["costumes", "costumes-womens", "costumes-superheroes", "costumes-superheroes-dc"],
    tags: { gender: ["Women"], size: ["Standard", "Plus Size"] },
  },
  {
    id: "p11",
    name: "St. Patrick's Day Leprechaun Hat",
    priceRange: "$6.99 – $9.99",
    image: placeholder,
    categories: ["costume-accessories", "costume-accessories-hats", "seasonal-st-patricks-day"],
    tags: { gender: ["Unisex"], size: ["One Size"], season: ["St. Patrick's Day"] },
  },
  {
    id: "p12",
    name: "Valentine's Cupid Wings",
    priceRange: "$11.99 – $17.99",
    image: placeholder,
    categories: ["costume-accessories", "seasonal-valentines-day"],
    tags: { gender: ["Women", "Unisex"], size: ["One Size"], season: ["Valentine's Day"] },
  },
];

/** Return all products in a category OR any of its descendants. */
export const getProductsForCategory = (slug: string): MockProduct[] =>
  PRODUCTS.filter((p) => p.categories.includes(slug));

/** Expose the full product list for cross-category analysis (e.g. recommender). */
export const getAllMockProducts = (): MockProduct[] => PRODUCTS;

export type FilterState = {
  gender: Set<string>;
  size: Set<string>;
  season: Set<string>;
};

export const emptyFilters = (): FilterState => ({
  gender: new Set(),
  size: new Set(),
  season: new Set(),
});

/**
 * Apply multi-tag filters. Within a group: OR (any selected matches).
 * Across groups: AND (must satisfy every active group).
 */
export const applyFilters = (
  products: MockProduct[],
  filters: FilterState,
): MockProduct[] => {
  return products.filter((p) => {
    const match = (group: keyof FilterState, productTags?: string[]) => {
      if (filters[group].size === 0) return true;
      if (!productTags || productTags.length === 0) return false;
      return productTags.some((t) => filters[group].has(t));
    };
    return (
      match("gender", p.tags.gender) &&
      match("size", p.tags.size) &&
      match("season", p.tags.season)
    );
  });
};

/** Compute available tag values from a product set, for showing only relevant filters. */
export const collectAvailableTags = (products: MockProduct[]) => {
  const out = { gender: new Set<string>(), size: new Set<string>(), season: new Set<string>() };
  for (const p of products) {
    p.tags.gender?.forEach((t) => out.gender.add(t));
    p.tags.size?.forEach((t) => out.size.add(t));
    p.tags.season?.forEach((t) => out.season.add(t));
  }
  // Preserve canonical order from PRODUCT_FILTERS
  const order = (group: keyof typeof PRODUCT_FILTERS, set: Set<string>) =>
    PRODUCT_FILTERS[group].filter((v) => set.has(v));
  return {
    gender: order("gender", out.gender),
    size: order("size", out.size),
    season: order("season", out.season),
  };
};