import { Link } from "react-router-dom";
import { ShoppingBag, Star } from "lucide-react";
import { PRODUCTS, useCart } from "@/lib/woo";
import type { Product } from "@/lib/woo/types";

type RecommendedItem = {
  product: Product;
  oldPrice: number;
  salePrice: number;
  discountPct: number;
  hot: boolean;
};

/** Pick 8 products spread across categories so the grid feels curated. */
const buildRecommended = (): RecommendedItem[] => {
  const byCategory = new Map<string, Product[]>();
  for (const p of PRODUCTS) {
    const list = byCategory.get(p.category) ?? [];
    list.push(p);
    byCategory.set(p.category, list);
  }

  // Round-robin across categories until we have 8.
  const buckets = Array.from(byCategory.values());
  const picked: Product[] = [];
  let i = 0;
  while (picked.length < 8 && buckets.some((b) => b.length > 0)) {
    const bucket = buckets[i % buckets.length];
    if (bucket && bucket.length > 0) {
      const next = bucket.shift();
      if (next) picked.push(next);
    }
    i++;
  }

  // Predetermined discount tiers cycling through the grid.
  const discountTiers = [10, 15, 20, 10, 15, 10, 20, 15];
  // Two HOT items, evenly spaced.
  const hotIndices = new Set([2, 5]);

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
  const { addItem } = useCart();

  if (items.length === 0) return null;

  return (
    <section
      aria-labelledby="recommended-products-heading"
      className="w-full bg-background"
    >
      <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 md:px-8 py-16 sm:py-20 md:py-24">
        <div className="mb-10 sm:mb-14 flex flex-col items-start gap-3">
          <span className="eyebrow text-foreground/55">Hand-picked for you</span>
          <h2
            id="recommended-products-heading"
            className="font-display text-[28px] sm:text-[36px] md:text-[44px] font-semibold tracking-[-0.02em] text-foreground leading-[1.05]"
          >
            More recommended products
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-5 sm:gap-6 md:grid-cols-4 md:gap-7 lg:gap-8">
          {items.map(({ product, oldPrice, salePrice, discountPct, hot }) => (
            <Link
              key={product.id}
              to={`/product/${product.slug}`}
              aria-label={`View ${product.name}`}
              className="group relative flex flex-col overflow-hidden rounded-[18px] bg-card ring-1 ring-foreground/[0.06] shadow-[0_1px_2px_-1px_rgba(15,23,42,0.04),0_12px_28px_-22px_rgba(15,23,42,0.18)] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 hover:ring-foreground/[0.12] hover:shadow-[0_2px_6px_-2px_rgba(15,23,42,0.06),0_28px_48px_-22px_rgba(15,23,42,0.28)]"
            >
              {/* Discount pill */}
              <span className="absolute left-4 top-4 z-10 inline-flex items-center rounded-full bg-[hsl(var(--logo-green))] px-2.5 py-[4px] text-[10px] font-bold tracking-[0.04em] text-white shadow-[0_4px_10px_-3px_hsl(var(--logo-green)/0.55)] ring-1 ring-white/30">
                -{discountPct}%
              </span>

              {/* HOT badge */}
              {hot && (
                <span className="absolute right-4 top-4 z-10 inline-flex items-center rounded-md bg-[hsl(var(--logo-red))] px-2 py-[4px] text-[10px] font-bold tracking-[0.06em] text-white shadow-[0_4px_10px_-3px_hsl(var(--logo-red)/0.55)] ring-1 ring-white/30">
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
                <span className="pointer-events-none absolute inset-4 rounded-xl ring-1 ring-foreground/[0.05]" />
              </div>

              {/* hairline divider between image + body */}
              <span aria-hidden className="block h-px w-full bg-foreground/[0.06]" />

              {/* Body */}
              <div className="relative flex flex-1 flex-col items-center bg-card px-5 pb-6 pt-5 text-center">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-foreground/45">
                  {product.categoryLabel}
                </p>
                <h3 className="mt-2 line-clamp-2 min-h-[2.6em] font-display text-[15px] font-semibold leading-snug tracking-tight text-foreground sm:text-[16px]">
                  {product.name}
                </h3>

                {product.reviewCount > 0 && (
                  <div className="mt-3">
                    <Stars rating={product.rating} count={product.reviewCount} />
                  </div>
                )}

                {/* Price row — slides up & fades out on hover so the CTA can take its place */}
                <div className="relative mt-4 flex h-10 w-full flex-1 items-end justify-center">
                  <div className="flex items-baseline gap-2 transition-all duration-300 ease-out group-hover:-translate-y-1 group-hover:opacity-0">
                    <span className="text-[12px] font-medium text-muted-foreground/80 line-through sm:text-[13px]">
                      {formatPrice(oldPrice)}
                    </span>
                    <span className="text-[16px] font-bold tracking-tight text-[hsl(var(--logo-red))] sm:text-[17px]">
                      {formatPrice(salePrice)}
                    </span>
                  </div>

                  {/* Hover-reveal Add to cart */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      addItem({
                        productId: product.id,
                        slug: product.slug,
                        name: product.name,
                        image: product.images[0] ?? "",
                        price: salePrice,
                      });
                    }}
                    className="absolute inset-x-0 bottom-0 mx-auto inline-flex h-10 w-full max-w-[180px] translate-y-2 items-center justify-center gap-1.5 rounded-full bg-foreground px-4 text-[11px] font-bold uppercase tracking-[0.1em] text-background opacity-0 shadow-[0_8px_20px_-10px_rgba(15,23,42,0.5)] transition-all duration-300 ease-out hover:bg-[hsl(var(--sage))] group-hover:translate-y-0 group-hover:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    Add to cart
                  </button>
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