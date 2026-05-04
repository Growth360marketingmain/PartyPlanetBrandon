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
        <div className="mb-8 sm:mb-10 flex flex-col items-start gap-3">
          <span className="eyebrow text-foreground/55">Hand-picked for you</span>
          <h2
            id="recommended-products-heading"
            className="font-display text-[28px] sm:text-[36px] md:text-[44px] font-semibold tracking-[-0.02em] text-foreground leading-[1.05]"
          >
            Recommended Products
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4 md:gap-x-6">
          {items.map(({ product, salePrice }, idx) => {
            // Rotating soft pastel tile colors keyed off logo palette.
            const tilePalette = [
              "hsl(var(--logo-yellow) / 0.14)",
              "hsl(var(--logo-pink) / 0.14)",
              "hsl(var(--logo-blue) / 0.14)",
              "hsl(var(--logo-green) / 0.14)",
              "hsl(var(--logo-purple) / 0.14)",
              "hsl(var(--logo-red) / 0.12)",
            ];
            const tileBg = tilePalette[idx % tilePalette.length];
            return (
              <div
                key={product.id}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-foreground/10 bg-card shadow-[0_2px_4px_-2px_rgba(15,23,42,0.06),0_12px_28px_-18px_rgba(15,23,42,0.18)] transition-all duration-300 hover:-translate-y-1 hover:border-foreground/20 hover:shadow-[0_8px_16px_-6px_rgba(15,23,42,0.1),0_24px_48px_-20px_rgba(15,23,42,0.28)]"
              >
                <Link
                  to={`/product/${product.slug}`}
                  aria-label={`View ${product.name}`}
                  className="relative block overflow-hidden border-b border-foreground/10"
                  style={{ backgroundColor: tileBg }}
                >
                  <div className="relative aspect-square w-full overflow-hidden">
                    {product.images[0] && (
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        loading="lazy"
                        decoding="async"
                        width={1250}
                        height={1250}
                        className="absolute inset-0 h-full w-full object-contain p-6 transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                      />
                    )}
                  </div>
                </Link>

                <div className="flex flex-1 flex-col gap-2 p-4">
                  <Link to={`/product/${product.slug}`} className="block">
                    <h3 className="line-clamp-2 min-h-[2.6em] text-[14px] font-semibold leading-snug text-foreground transition-colors group-hover:text-[hsl(var(--logo-purple))]">
                      {product.name}
                    </h3>
                  </Link>

                  <div className="min-h-[16px]">
                    {product.reviewCount > 0 && (
                      <div className="flex justify-start">
                        <Stars rating={product.rating} count={product.reviewCount} />
                      </div>
                    )}
                  </div>

                  <div className="flex items-baseline gap-2">
                    <span className="text-[15px] font-bold text-[hsl(var(--logo-red))]">
                      {formatPrice(salePrice)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      addItem({
                        productId: product.id,
                        slug: product.slug,
                        name: product.name,
                        image: product.images[0] ?? "",
                        price: salePrice,
                      })
                    }
                    className="mt-2 inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full bg-foreground text-[12px] font-bold uppercase tracking-[0.1em] text-background shadow-[0_6px_16px_-8px_rgba(15,23,42,0.45)] transition-all hover:bg-[hsl(var(--logo-purple))] hover:shadow-[0_10px_22px_-10px_hsl(var(--logo-purple)/0.7)]"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    Add to cart
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default RecommendedProducts;