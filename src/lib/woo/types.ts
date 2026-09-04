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
  /** All Woo category IDs this product belongs to. */
  categoryIds?: number[];
  /** All Woo category display names this product belongs to. */
  categoryNames?: string[];
  /** All Woo categories with hierarchy info ("Parent > Child > Leaf"). */
  categoryPaths?: string[];
  /** Ordered parent chains (root → leaf) for each Woo category. */
  categoryLineages?: Array<Array<{ id: number; name: string; slug: string }>>;
  primaryCategoryPath?: string;
  primaryCategoryLineage?: Array<{ id: number; name: string; slug: string }>;
  price: Money;
  salePrice?: Money;
  rating: number; // 0-5
  reviewCount: number;
  images: string[]; // urls or imported assets
  shortDescription: string;
  description: string;
  /** HTML description written for the site when WooCommerce has none. */
  descriptionHtml?: string;
  /** Search-snippet copy generated alongside `descriptionHtml`. */
  metaDescription?: string;
  variants?: VariantGroup[];
  inStock: boolean;
  isNew?: boolean;
  reviews?: Review[];
  /** Normalized variation sizes (e.g. ["5 inch","11 inch"]) for variable products. */
  sizes?: string[];
  /** Size selected by an active filter — what the card should display. */
  matchedSize?: string;
  /** True when this product is a frontend-only grouping of multiple Woo products/variations. */
  isVirtualGroup?: boolean;
  /** When isVirtualGroup, the selectable options that map to real Woo product/variation ids. */
  virtualOptions?: VirtualOption[];
  /** Exact units left from Woo. null = stock not tracked for this product. */
  stockQuantity?: number | null;
  /** Whether Woo manages stock for this product (or any of its variations). */
  manageStock?: boolean;
  /** Woo `backorders` field: "no" | "notify" | "yes". */
  backorders?: string | null;
  // ---- normalized attributes from the products table (PDP details) ----
  sku?: string | null;
  brand?: string | null;
  productTypeNorm?: string | null;
  balloonType?: string | null;
  inflationType?: string | null;
  shape?: string | null;
  finish?: string | null;
  packCount?: number | null;
  sizeGroup?: string | null;
  material?: string[];
  colorFamily?: string[];
  colorExact?: string[];
  theme?: string[];
  occasion?: string[];
  holiday?: string[];
  characterName?: string[];
  license?: string[];
  ageGroup?: string | null;
  audienceGender?: string | null;
  season?: string | null;
  indoorOutdoor?: string | null;
  reusableDisposable?: string | null;
}

export interface VirtualOption {
  id: string;
  optionType: string; // e.g. "size"
  optionLabel: string; // e.g. "5 inch", "M 7-8"
  position: number;
  wooProductId: number;
  wooVariationId?: number | null;
  sku?: string | null;
  price?: number | null;
  salePrice?: number | null;
  stockStatus?: string | null;
  stockQuantity?: number | null;
  imageUrl?: string | null;
  sourceTitle?: string;
  sourceType?: "simple" | "variation";
}

export interface Category {
  slug: string;
  label: string;
  emoji: string;
}

export interface CartItem {
  productId: string;
  /** WooCommerce variation_id when product is a variable product. */
  variationId?: string;
  slug: string;
  name: string;
  image: string;
  price: Money; // unit price actually charged (sale or regular)
  quantity: number;
  variantSummary?: string;
  /** Hard cap on quantity for this SKU, sourced from Woo stock_quantity.
   *  When set, the cart store will clamp adds/updates to this number. */
  maxStock?: number;
  /** Bouquet customizer (or other) line-item meta to display in cart/checkout. */
  customizations?: Array<{ key: string; label: string; value: string; priceDelta?: number }>;
  /** True only for balloon bouquets. Drives the local-delivery option in cart. */
  eligibleForLocalDelivery?: boolean;
  /** Primary category slug — used to suggest similar upsell items. */
  category?: string;
  /** All category slugs this item belongs to — used for upsell matching. */
  categorySlugs?: string[];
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