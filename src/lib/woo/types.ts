export type Money = number; // USD, in dollars

export interface VariantOption {
  id: string;
  label: string;
  swatch?: string; // hex color
}

export interface VariantGroup {
  name: string; // e.g. "Color", "Size"
  options: VariantOption[];
}

export interface Review {
  id: string;
  author: string;
  rating: number; // 1-5
  date: string;
  title?: string;
  body: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: string; // category slug
  categoryLabel: string;
  /** All Woo categories this product belongs to (slugs). */
  categorySlugs?: string[];
  /** All Woo categories with hierarchy info. */
  categoryPaths?: string[];
  primaryCategoryPath?: string;
  price: Money;
  salePrice?: Money;
  rating: number; // 0-5
  reviewCount: number;
  images: string[]; // urls or imported assets
  shortDescription: string;
  description: string;
  variants?: VariantGroup[];
  inStock: boolean;
  isNew?: boolean;
  reviews?: Review[];
}

export interface Category {
  slug: string;
  label: string;
  emoji: string;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  image: string;
  price: Money; // unit price actually charged (sale or regular)
  quantity: number;
  variantSummary?: string;
}

export interface ProductsQuery {
  category?: string;
  search?: string;
  sort?: "featured" | "price-asc" | "price-desc" | "newest" | "rating";
  minPrice?: number;
  maxPrice?: number;
  onSaleOnly?: boolean;
  /** Color slugs (matched loosely against name/description for placeholder data). */
  colors?: string[];
  page?: number;
  perPage?: number;
}