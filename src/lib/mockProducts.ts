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
  /** Optional canonical slug — used to deep-link into the PDP (`/product/:slug`). */
  slug?: string;
  /** Lowest sellable price — used for sort + price facet. */
  price: number;
  /** Optional original price for "on sale" facet. */
  compareAtPrice?: number;
  /** Average rating 0-5. */
  rating: number;
  reviewCount: number;
  brand: string;
  /** ISO date used for "Newest" sort. */
  createdAt: string;
  /** Marketing flags surfaced as facets. */
  flags?: { bestseller?: boolean; new?: boolean };
};

const placeholder = "/placeholder.svg";

/**
 * Hand-seeded sample products that cover several category slugs and a
 * cross-section of filter tags so filtering is visibly meaningful.
 */
const PRODUCTS: MockProduct[] = [
  {
    id: "p1",
    slug: "classic-witch-costume",
    name: "Classic Witch Costume",
    priceRange: "$24.99 – $39.99",
    image: placeholder,
    categories: ["costumes", "costumes-womens", "costumes-womens-fantasy"],
    tags: { gender: ["Women"], size: ["Standard"], season: ["Halloween"] },
    price: 24.99,
    compareAtPrice: 39.99,
    rating: 4.6,
    reviewCount: 184,
    brand: "Party Planet",
    createdAt: "2025-08-12",
    flags: { bestseller: true },
  },
  {
    id: "p2",
    slug: "plus-size-witch-costume",
    name: "Plus-Size Witch Costume",
    priceRange: "$34.99 – $49.99",
    image: placeholder,
    categories: ["costumes", "costumes-womens", "costumes-womens-plus-size", "costumes-womens-fantasy"],
    tags: { gender: ["Women"], size: ["Plus Size"], season: ["Halloween"] },
    price: 34.99,
    compareAtPrice: 49.99,
    rating: 4.7,
    reviewCount: 96,
    brand: "Party Planet",
    createdAt: "2025-09-02",
  },
  {
    id: "p3",
    slug: "inflatable-t-rex-costume",
    name: "Inflatable T-Rex Costume",
    priceRange: "$44.99 – $59.99",
    image: placeholder,
    categories: ["costumes", "costumes-mens", "costumes-mens-inflatable", "costumes-funny", "costumes-funny-inflatable"],
    tags: { gender: ["Men", "Unisex"], size: ["One Size"], season: ["Halloween"] },
    price: 44.99,
    compareAtPrice: 59.99,
    rating: 4.8,
    reviewCount: 412,
    brand: "FunFlate",
    createdAt: "2025-07-19",
    flags: { bestseller: true },
  },
  {
    id: "p4",
    slug: "kids-dinosaur-onesie",
    name: "Kids Dinosaur Onesie",
    priceRange: "$22.99 – $44.99",
    image: placeholder,
    categories: ["costumes", "costumes-kids", "costumes-kids-animals"],
    tags: { gender: ["Kids", "Boys", "Girls"], size: ["Standard"] },
    price: 22.99,
    rating: 4.5,
    reviewCount: 73,
    brand: "Party Planet",
    createdAt: "2026-01-04",
    flags: { new: true },
  },
  {
    id: "p5",
    slug: "toddler-pumpkin-costume",
    name: "Toddler Pumpkin Costume",
    priceRange: "$18.99 – $26.99",
    image: placeholder,
    categories: ["costumes", "costumes-kids", "costumes-kids-toddlers", "costumes-kids-halloween-classics"],
    tags: { gender: ["Toddlers"], size: ["Standard"], season: ["Halloween", "Fall"] },
    price: 18.99,
    rating: 4.3,
    reviewCount: 51,
    brand: "LittleFête",
    createdAt: "2025-10-30",
  },
  {
    id: "p6",
    slug: "santa-suit-deluxe",
    name: "Santa Suit — Deluxe",
    priceRange: "$59.99 – $89.99",
    image: placeholder,
    categories: ["costumes", "costumes-mens", "seasonal-christmas"],
    tags: { gender: ["Men"], size: ["Standard", "Plus Size"], season: ["Christmas"] },
    price: 59.99,
    compareAtPrice: 89.99,
    rating: 4.9,
    reviewCount: 251,
    brand: "Party Planet",
    createdAt: "2025-11-11",
    flags: { bestseller: true },
  },
  {
    id: "p7",
    slug: "easter-bunny-costume",
    name: "Easter Bunny Costume",
    priceRange: "$39.99 – $54.99",
    image: placeholder,
    categories: ["costumes", "seasonal-easter"],
    tags: { gender: ["Unisex"], size: ["One Size"], season: ["Easter"] },
    price: 39.99,
    rating: 4.4,
    reviewCount: 38,
    brand: "Hopster",
    createdAt: "2026-02-14",
    flags: { new: true },
  },
  {
    id: "p8",
    slug: "vampire-cape-adult",
    name: "Vampire Cape — Adult",
    priceRange: "$14.99 – $24.99",
    image: placeholder,
    categories: ["costumes", "costumes-horror", "costumes-horror-vampires"],
    tags: { gender: ["Men", "Women", "Unisex"], size: ["One Size"], season: ["Halloween"] },
    price: 14.99,
    rating: 4.4,
    reviewCount: 312,
    brand: "Party Planet",
    createdAt: "2024-09-04",
  },
  {
    id: "p9",
    slug: "spider-man-kids-costume",
    name: "Spider-Man Kids Costume",
    priceRange: "$29.99 – $44.99",
    image: placeholder,
    categories: ["costumes", "costumes-kids", "costumes-superheroes", "costumes-superheroes-marvel"],
    tags: { gender: ["Kids", "Boys"], size: ["Standard"] },
    price: 29.99,
    rating: 4.7,
    reviewCount: 489,
    brand: "Marvel",
    createdAt: "2025-06-20",
    flags: { bestseller: true },
  },
  {
    id: "p10",
    slug: "wonder-woman-adult-costume",
    name: "Wonder Woman Adult Costume",
    priceRange: "$39.99 – $59.99",
    image: placeholder,
    categories: ["costumes", "costumes-womens", "costumes-superheroes", "costumes-superheroes-dc"],
    tags: { gender: ["Women"], size: ["Standard", "Plus Size"] },
    price: 39.99,
    rating: 4.6,
    reviewCount: 207,
    brand: "DC",
    createdAt: "2025-05-15",
  },
  {
    id: "p11",
    name: "St. Patrick's Day Leprechaun Hat",
    priceRange: "$6.99 – $9.99",
    image: placeholder,
    categories: ["costume-accessories", "costume-accessories-hats", "seasonal-st-patricks-day"],
    tags: { gender: ["Unisex"], size: ["One Size"], season: ["St. Patrick's Day"] },
    price: 6.99,
    rating: 4.2,
    reviewCount: 22,
    brand: "Party Planet",
    createdAt: "2026-02-01",
  },
  {
    id: "p12",
    name: "Valentine's Cupid Wings",
    priceRange: "$11.99 – $17.99",
    image: placeholder,
    categories: ["costume-accessories", "seasonal-valentines-day"],
    tags: { gender: ["Women", "Unisex"], size: ["One Size"], season: ["Valentine's Day"] },
    price: 11.99,
    rating: 4.1,
    reviewCount: 14,
    brand: "LittleFête",
    createdAt: "2026-01-22",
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
  brand: Set<string>;
  /** Minimum rating threshold (0 = no filter, otherwise 1-5). */
  rating: number;
  /** Inclusive price range — null = no bound. */
  priceMin: number | null;
  priceMax: number | null;
  /** Marketing flag toggles. */
  onSale: boolean;
  bestseller: boolean;
  newOnly: boolean;
};

export const emptyFilters = (): FilterState => ({
  gender: new Set(),
  size: new Set(),
  season: new Set(),
  brand: new Set(),
  rating: 0,
  priceMin: null,
  priceMax: null,
  onSale: false,
  bestseller: false,
  newOnly: false,
});

export type SortKey = "relevance" | "price-asc" | "price-desc" | "rating" | "newest" | "bestselling";

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "relevance", label: "Relevance" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating", label: "Top Rated" },
  { value: "bestselling", label: "Bestselling" },
  { value: "newest", label: "Newest" },
];

/**
 * Apply multi-tag filters. Within a group: OR (any selected matches).
 * Across groups: AND (must satisfy every active group).
 */
export const applyFilters = (
  products: MockProduct[],
  filters: FilterState,
): MockProduct[] => {
  return products.filter((p) => {
    const matchTag = (group: "gender" | "size" | "season", productTags?: string[]) => {
      if (filters[group].size === 0) return true;
      if (!productTags || productTags.length === 0) return false;
      return productTags.some((t) => filters[group].has(t));
    };
    if (!matchTag("gender", p.tags.gender)) return false;
    if (!matchTag("size", p.tags.size)) return false;
    if (!matchTag("season", p.tags.season)) return false;
    if (filters.brand.size > 0 && !filters.brand.has(p.brand)) return false;
    if (filters.rating > 0 && p.rating < filters.rating) return false;
    if (filters.priceMin != null && p.price < filters.priceMin) return false;
    if (filters.priceMax != null && p.price > filters.priceMax) return false;
    if (filters.onSale && !(p.compareAtPrice && p.compareAtPrice > p.price)) return false;
    if (filters.bestseller && !p.flags?.bestseller) return false;
    if (filters.newOnly && !p.flags?.new) return false;
    return true;
  });
};

/** Apply sort key to a product list. Returns a new array. */
export const sortProducts = (products: MockProduct[], sort: SortKey): MockProduct[] => {
  const arr = [...products];
  switch (sort) {
    case "price-asc":
      return arr.sort((a, b) => a.price - b.price);
    case "price-desc":
      return arr.sort((a, b) => b.price - a.price);
    case "rating":
      return arr.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    case "bestselling":
      return arr.sort((a, b) => b.reviewCount - a.reviewCount);
    case "newest":
      return arr.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    case "relevance":
    default:
      return arr;
  }
};

/** Active facet count, used for the "Filters (n)" pill. */
export const countActiveFilters = (f: FilterState): number =>
  f.gender.size + f.size.size + f.season.size + f.brand.size +
  (f.rating > 0 ? 1 : 0) +
  (f.priceMin != null || f.priceMax != null ? 1 : 0) +
  (f.onSale ? 1 : 0) + (f.bestseller ? 1 : 0) + (f.newOnly ? 1 : 0);

/** Min / max sellable price across a product set, used to seed range slider. */
export const computePriceBounds = (products: MockProduct[]): [number, number] => {
  if (products.length === 0) return [0, 0];
  let lo = Infinity;
  let hi = -Infinity;
  for (const p of products) {
    if (p.price < lo) lo = p.price;
    if (p.price > hi) hi = p.price;
  }
  return [Math.floor(lo), Math.ceil(hi)];
};

/** Serialize filter state to URLSearchParams (only writes non-default keys). */
export const filtersToParams = (f: FilterState, sort: SortKey, base?: URLSearchParams) => {
  const p = new URLSearchParams(base?.toString() ?? "");
  const setMulti = (k: string, vals: Set<string>) => {
    p.delete(k);
    if (vals.size > 0) p.set(k, [...vals].join(","));
  };
  setMulti("gender", f.gender);
  setMulti("size", f.size);
  setMulti("season", f.season);
  setMulti("brand", f.brand);
  p.delete("rating"); if (f.rating > 0) p.set("rating", String(f.rating));
  p.delete("min"); if (f.priceMin != null) p.set("min", String(f.priceMin));
  p.delete("max"); if (f.priceMax != null) p.set("max", String(f.priceMax));
  p.delete("sale"); if (f.onSale) p.set("sale", "1");
  p.delete("best"); if (f.bestseller) p.set("best", "1");
  p.delete("new"); if (f.newOnly) p.set("new", "1");
  p.delete("sort"); if (sort !== "relevance") p.set("sort", sort);
  return p;
};

/** Hydrate filter state + sort from URLSearchParams. */
export const filtersFromParams = (p: URLSearchParams): { filters: FilterState; sort: SortKey } => {
  const f = emptyFilters();
  const split = (k: string) => (p.get(k) ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  split("gender").forEach((v) => f.gender.add(v));
  split("size").forEach((v) => f.size.add(v));
  split("season").forEach((v) => f.season.add(v));
  split("brand").forEach((v) => f.brand.add(v));
  const r = Number(p.get("rating") ?? 0);
  f.rating = Number.isFinite(r) && r >= 1 && r <= 5 ? r : 0;
  const min = p.get("min"); const max = p.get("max");
  f.priceMin = min != null && min !== "" ? Number(min) : null;
  f.priceMax = max != null && max !== "" ? Number(max) : null;
  f.onSale = p.get("sale") === "1";
  f.bestseller = p.get("best") === "1";
  f.newOnly = p.get("new") === "1";
  const sortRaw = p.get("sort") as SortKey | null;
  const sort: SortKey = (["price-asc", "price-desc", "rating", "newest", "bestselling"] as SortKey[])
    .includes(sortRaw as SortKey) ? (sortRaw as SortKey) : "relevance";
  return { filters: f, sort };
};

/** Lightweight client-side keyword search across name, brand, tags. */
export const searchProducts = (q: string, limit = 8): MockProduct[] => {
  const needle = q.trim().toLowerCase();
  if (!needle) return [];
  const tokens = needle.split(/\s+/);
  const score = (p: MockProduct): number => {
    const hay = `${p.name} ${p.brand} ${[...(p.tags.gender ?? []), ...(p.tags.size ?? []), ...(p.tags.season ?? [])].join(" ")}`.toLowerCase();
    let s = 0;
    for (const t of tokens) {
      if (!hay.includes(t)) return 0;
      if (p.name.toLowerCase().startsWith(t)) s += 6;
      else if (p.name.toLowerCase().includes(t)) s += 4;
      if (p.brand.toLowerCase().includes(t)) s += 2;
      s += 1;
    }
    s += Math.min(p.reviewCount / 100, 3);
    return s;
  };
  return PRODUCTS.map((p) => ({ p, s: score(p) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, limit)
    .map((x) => x.p);
};

/** Old `applyFilters` helper kept for backwards compatibility (no-op). */
const _legacy = (products: MockProduct[]) => {
  return products.filter(() => {
    return (
      true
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