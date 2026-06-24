import { Link } from "react-router-dom";
import { ShoppingBag, Star, Layers, Phone } from "lucide-react";
import { useCart } from "@/lib/woo";
import { useDbProducts } from "@/lib/woo/useDbProducts";
import { isCallToOrder, CALL_TO_ORDER_PHONE_TEL } from "@/config/callToOrderProducts";
import { isCustomizableBouquet } from "@/lib/bouquet-customizer";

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
  // World Cup tie-in: pull from the Soccer category so the home page
  // reflects what shoppers are coming in for during the tournament.
  const { rows, loading } = useDbProducts({
    category: "soccer",
    includeChildren: true,
    sort: "featured",
    perPage: 8,
  });
  const products = rows;
  const { addItem } = useCart();

  if (loading && products.length === 0) {
    return (
      <section aria-label="Recommended products loading" className="w-full bg-background">
        <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 md:px-8 py-16 sm:py-20 md:py-24">
          <div className="mb-8 h-10 w-72 animate-pulse rounded bg-foreground/5" />
          <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4 md:gap-x-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="overflow-hidden rounded-2xl border border-foreground/10 bg-card">
                <div className="aspect-square w-full animate-pulse bg-foreground/5" />
                <div className="space-y-2 p-4">
                  <div className="h-4 w-3/4 animate-pulse rounded bg-foreground/5" />
                  <div className="h-4 w-1/3 animate-pulse rounded bg-foreground/5" />
                  <div className="mt-2 h-11 w-full animate-pulse rounded-full bg-foreground/5" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }
  if (products.length === 0) return null;
  const items = products.slice(0, 8);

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
          {items.map((product) => {
            const image = product.main_image_url ?? "";
            const sale = product.sale_price && Number(product.sale_price) > 0 ? Number(product.sale_price) : null;
            const regular = Number(product.regular_price ?? 0) || Number(product.price ?? 0) || 0;
            const numericPrice = sale ?? regular;
            const priceLabel = numericPrice ? `$${numericPrice.toFixed(2)}` : "";
            const rating = 0;
            const reviewCount = 0;
            const callToOrder = isCallToOrder(product.slug);
            const needsCustomization = isCustomizableBouquet({
              slug: product.slug,
              category_slugs: product.category_slugs,
              category_names: product.category_names,
            });
            const hasMultipleSizes = Array.isArray(product.size_norm) && product.size_norm.length > 1;
            const isVariable = product.product_type === "variable" || !!product.is_virtual_group;
            const requiresChoice = needsCustomization || hasMultipleSizes || isVariable;
            return (
              <div
                key={product.woo_id}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-foreground/10 bg-card shadow-[0_2px_4px_-2px_rgba(15,23,42,0.06),0_12px_28px_-18px_rgba(15,23,42,0.18)] transition-all duration-300 hover:-translate-y-1 hover:border-foreground/20 hover:shadow-[0_8px_16px_-6px_rgba(15,23,42,0.1),0_24px_48px_-20px_rgba(15,23,42,0.28)]"
              >
                <Link
                  to={`/product/${product.slug}`}
                  aria-label={`View ${product.name}`}
                  className="relative block overflow-hidden border-b border-foreground/10 bg-white"
                >
                  <div className="relative aspect-square w-full overflow-hidden">
                    {image && (
                      <img
                        src={image}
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
                    {reviewCount > 0 && (
                      <div className="flex justify-start">
                        <Stars rating={rating} count={reviewCount} />
                      </div>
                    )}
                  </div>

                  <div className="flex items-baseline gap-2">
                    <span className="text-[15px] font-bold text-foreground">
                      {priceLabel}
                    </span>
                  </div>

                  {callToOrder ? (
                    <a
                      href={CALL_TO_ORDER_PHONE_TEL}
                      className="mt-2 inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full bg-foreground text-[12px] font-bold uppercase tracking-[0.1em] text-background shadow-[0_6px_16px_-8px_rgba(15,23,42,0.45)] transition-all hover:bg-foreground/90"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      Call to order
                    </a>
                  ) : requiresChoice ? (
                    <Link
                      to={`/product/${product.slug}`}
                      className="mt-2 inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full bg-foreground text-[12px] font-bold uppercase tracking-[0.1em] text-background shadow-[0_6px_16px_-8px_rgba(15,23,42,0.45)] transition-all hover:bg-foreground/90"
                    >
                      <Layers className="h-3.5 w-3.5" />
                      Choose options
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        addItem({
                          productId: String(product.woo_id),
                          slug: product.slug,
                          name: product.name,
                          image,
                          price: numericPrice,
                          category: product.primary_category_slug ?? product.category_slugs?.[0],
                          categorySlugs: product.category_slugs,
                        })
                      }
                      className="mt-2 inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full bg-sage text-[12px] font-bold uppercase tracking-[0.1em] text-sage-foreground shadow-[0_6px_16px_-8px_hsl(var(--sage)/0.55)] transition-all hover:bg-sage/90 hover:shadow-[0_10px_22px_-10px_hsl(var(--sage)/0.7)]"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      Add to cart
                    </button>
                  )}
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