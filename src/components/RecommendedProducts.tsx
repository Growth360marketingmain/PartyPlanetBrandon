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
      <div className="mx-auto w-full max-w-[1450px] px-3 sm:px-4 md:px-6 py-12 sm:py-16 md:py-20">
        <div className="mb-8 sm:mb-10 flex items-end justify-between gap-4">
          <div>
            <span className="eyebrow text-foreground/55">Hand-picked for you</span>
            <h2
              id="recommended-products-heading"
              className="mt-2 font-display text-[26px] sm:text-[34px] md:text-[42px] font-semibold tracking-tight text-foreground leading-[1.02]"
            >
              More recommended products
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 md:grid-cols-4 lg:grid-cols-6 lg:gap-6">
          {items.map(({ product, oldPrice, salePrice, discountPct, hot }) => (
            <Link
              key={product.id}
              to={`/product/${product.slug}`}
              aria-label={`View ${product.name}`}
              className="group relative flex flex-col overflow-hidden rounded-[20px] bg-card ring-1 ring-foreground/[0.07] outline outline-1 outline-white/60 -outline-offset-[1px] shadow-[0_1px_0_0_rgba(255,255,255,0.7)_inset,0_2px_4px_-2px_rgba(15,23,42,0.05),0_18px_36px_-22px_rgba(15,23,42,0.22)] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 hover:ring-foreground/12 hover:shadow-[0_1px_0_0_rgba(255,255,255,0.8)_inset,0_4px_10px_-2px_rgba(15,23,42,0.08),0_30px_50px_-20px_rgba(15,23,42,0.32)]"
            >
              {/* Discount pill */}
              <span className="absolute left-3 top-3 z-10 inline-flex items-center rounded-full bg-[hsl(var(--logo-green))] px-2.5 py-[4px] text-[10px] font-bold tracking-[0.04em] text-white shadow-[0_4px_10px_-3px_hsl(var(--logo-green)/0.55)] ring-1 ring-white/30">
                -{discountPct}%
              </span>

              {/* HOT badge */}
              {hot && (
                <span className="absolute right-3 top-3 z-10 inline-flex items-center rounded-md bg-[hsl(var(--logo-red))] px-2 py-[4px] text-[10px] font-bold tracking-[0.06em] text-white shadow-[0_4px_10px_-3px_hsl(var(--logo-red)/0.55)] ring-1 ring-white/30">
                  HOT
                </span>
              )}

              {/* Image placeholder — intentionally blank, premium tinted surface */}
              <div
                aria-hidden
                className="relative aspect-square w-full overflow-hidden bg-[radial-gradient(120%_90%_at_50%_0%,hsl(var(--sage)/0.08),transparent_60%),linear-gradient(180deg,hsl(45_38%_99%),hsl(45_30%_94%))]"
              >
                {/* subtle grain */}
                <span
                  className="pointer-events-none absolute inset-0 opacity-[0.5]"
                  style={{
                    backgroundImage:
                      "radial-gradient(hsl(220 15% 20% / 0.05) 1px, transparent 1px)",
                    backgroundSize: "3px 3px",
                    maskImage: "linear-gradient(180deg, black, transparent 75%)",
                  }}
                />
                {/* corner hairline frame for premium feel */}
                <span className="pointer-events-none absolute inset-3 rounded-xl ring-1 ring-foreground/[0.05]" />
              </div>

              {/* hairline divider between image + body */}
              <span aria-hidden className="block h-px w-full bg-foreground/[0.06]" />

              {/* Body */}
              <div className="flex flex-1 flex-col items-center bg-card px-3 pb-5 pt-4 text-center">
                <h3 className="line-clamp-2 min-h-[2.6em] font-display text-[14px] font-semibold leading-snug tracking-tight text-foreground sm:text-[15px]">
                  {product.name}
                </h3>
                <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-foreground/45 sm:text-[11px]">
                  {product.categoryLabel}
                </p>

                {product.reviewCount > 0 && (
                  <div className="mt-2.5">
                    <Stars rating={product.rating} count={product.reviewCount} />
                  </div>
                )}

                <div className="mt-3.5 flex flex-1 items-end justify-center gap-1.5">
                  <span className="text-[12px] font-medium text-muted-foreground/80 line-through sm:text-[13px]">
                    {formatPrice(oldPrice)}
                  </span>
                  <span className="text-[15px] font-bold tracking-tight text-[hsl(var(--logo-red))] sm:text-[16px]">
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