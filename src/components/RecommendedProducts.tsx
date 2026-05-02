import { Link } from "react-router-dom";
import { Star } from "lucide-react";
import { PRODUCTS } from "@/lib/woo";
import type { Product } from "@/lib/woo/types";

type RecommendedItem = {
  product: Product;
  oldPrice: number;
  salePrice: number;
  discountPct: number;
  hot: boolean;
};

/** Pick 12 products spread across categories so the grid feels curated. */
const buildRecommended = (): RecommendedItem[] => {
  const byCategory = new Map<string, Product[]>();
  for (const p of PRODUCTS) {
    const list = byCategory.get(p.category) ?? [];
    list.push(p);
    byCategory.set(p.category, list);
  }

  // Round-robin across categories until we have 12.
  const buckets = Array.from(byCategory.values());
  const picked: Product[] = [];
  let i = 0;
  while (picked.length < 12 && buckets.some((b) => b.length > 0)) {
    const bucket = buckets[i % buckets.length];
    if (bucket && bucket.length > 0) {
      const next = bucket.shift();
      if (next) picked.push(next);
    }
    i++;
  }

  // Predetermined discount tiers cycling through the grid.
  const discountTiers = [10, 15, 10, 15, 15, 10, 15, 10, 15, 15, 10, 15];
  // Two HOT items, evenly spaced.
  const hotIndices = new Set([2, 4]);

  return picked.map((product, idx) => {
    const discountPct = discountTiers[idx] ?? 10;
    const sale = product.salePrice ?? product.price;
    // If no real salePrice, fabricate an "old" price from the discount tier.
    const oldPrice = product.salePrice
      ? product.price
      : Math.round((sale / (1 - discountPct / 100)) * 100) / 100;
    return {
      product,
      oldPrice,
      salePrice: sale,
      discountPct,
      hot: hotIndices.has(idx),
    };
  });
};

const formatPrice = (n: number) =>
  `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const Stars = ({ rating, count }: { rating: number; count: number }) => {
  const rounded = Math.max(0, Math.min(5, Math.round(rating)));
  return (
    <div
      className="flex items-center justify-center gap-0.5"
      aria-label={`${rounded} out of 5 stars, ${count} reviews`}
    >
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          aria-hidden
          className={`h-3.5 w-3.5 ${
            i < rounded
              ? "fill-[hsl(var(--logo-yellow))] text-[hsl(var(--logo-yellow))]"
              : "text-foreground/15"
          }`}
          strokeWidth={1.5}
        />
      ))}
    </div>
  );
};

const RecommendedProducts = () => {
  const items = buildRecommended();

  if (items.length === 0) return null;

  return (
    <section
      aria-labelledby="recommended-products-heading"
      className="w-full bg-background"
    >
      <div className="mx-auto w-full max-w-[1450px] px-3 sm:px-4 md:px-6 py-10 sm:py-12 md:py-14">
        <div className="mb-6 sm:mb-8">
          <h2
            id="recommended-products-heading"
            className="font-display text-[24px] sm:text-[30px] md:text-[36px] font-semibold tracking-tight text-foreground leading-[1.05]"
          >
            More recommended products
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-6 lg:gap-5">
          {items.map(({ product, oldPrice, salePrice, discountPct, hot }) => (
            <Link
              key={product.id}
              to={`/product/${product.slug}`}
              aria-label={`View ${product.name}`}
              className="group relative flex flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/[0.06] shadow-[0_1px_2px_rgba(15,23,42,0.04),0_10px_24px_-18px_rgba(15,23,42,0.18)] transition-all duration-400 ease-out hover:-translate-y-1 hover:ring-foreground/10 hover:shadow-[0_2px_6px_rgba(15,23,42,0.06),0_24px_40px_-20px_rgba(15,23,42,0.28)]"
            >
              {/* Discount pill */}
              <span className="absolute left-3 top-3 z-10 inline-flex items-center rounded-full bg-[hsl(var(--logo-green))] px-2 py-[3px] text-[10px] font-bold tracking-wide text-white shadow-sm">
                -{discountPct}%
              </span>

              {/* HOT badge */}
              {hot && (
                <span className="absolute right-3 top-3 z-10 inline-flex items-center rounded-md bg-[hsl(var(--logo-red))] px-1.5 py-[3px] text-[10px] font-bold tracking-wide text-white shadow-sm">
                  HOT
                </span>
              )}

              {/* Image */}
              <div className="relative aspect-square w-full overflow-hidden bg-white">
                <img
                  src={product.images[0]}
                  alt={product.name}
                  loading="lazy"
                  decoding="async"
                  sizes="(min-width: 1024px) 16vw, (min-width: 640px) 33vw, 50vw"
                  className="h-full w-full object-contain p-4 transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                />
              </div>

              {/* Body */}
              <div className="flex flex-1 flex-col items-center px-3 pb-4 pt-3 text-center">
                <h3 className="line-clamp-2 min-h-[2.6em] text-[13px] font-semibold leading-snug text-foreground sm:text-[14px]">
                  {product.name}
                </h3>
                <p className="mt-1 text-[11px] font-medium text-foreground/55 sm:text-[12px]">
                  {product.categoryLabel}
                </p>

                {product.reviewCount > 0 && (
                  <div className="mt-2">
                    <Stars rating={product.rating} count={product.reviewCount} />
                  </div>
                )}

                <div className="mt-3 flex flex-1 items-end justify-center gap-1.5">
                  <span className="text-[12px] font-medium text-muted-foreground line-through sm:text-[13px]">
                    {formatPrice(oldPrice)}
                  </span>
                  <span className="text-[14px] font-bold tracking-tight text-[hsl(var(--logo-red))] sm:text-[15px]">
                    {formatPrice(salePrice)}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default RecommendedProducts;