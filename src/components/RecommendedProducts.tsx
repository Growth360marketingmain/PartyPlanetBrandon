import { Link } from "react-router-dom";
import { ShoppingBag, Layers, Phone } from "lucide-react";

import { useCart, isMylarBalloon } from "@/lib/woo";
import { useDbProducts } from "@/lib/woo/useDbProducts";
import { isCallToOrder, CALL_TO_ORDER_PHONE_TEL } from "@/config/callToOrderProducts";
import { isCustomizableBouquet } from "@/lib/bouquet-customizer";
import { proxifyImageUrl, imageFallbackUrl } from "@/lib/image-proxy";
import { useHalloweenSeason } from "@/lib/season/halloween";
import { useChristmasSeason } from "@/lib/season/christmas";
import { ChristmasAddToCartContent } from "@/components/christmas/ChristmasCartButton";
import { HalloweenAddToCartContent } from "@/components/halloween/PumpkinIcon";

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Resolves display price from a raw Woo product row. Shared with WooProductCategorySection. */
function resolveDisplayPrice(p: {
  sale_price?: string | number | null;
  regular_price?: string | number | null;
  price?: string | number | null;
}): string {
  const sale = p.sale_price && Number(p.sale_price) > 0 ? Number(p.sale_price) : null;
  const reg = Number(p.regular_price ?? 0) || Number(p.price ?? 0) || 0;
  const display = sale ?? reg;
  return display ? `$${display.toFixed(2)}` : "";
}

/** Determines whether a product requires the user to make a choice before adding to cart. */
function requiresProductChoice(product: {
  slug: string;
  category_slugs?: string[];
  category_names?: string[];
  size_norm?: unknown;
  product_type?: string;
  is_virtual_group?: unknown;
  name?: string;
}): boolean {
  if (isMylarBalloon({
    name: product.name ?? "",
    categorySlugs: product.category_slugs ?? [],
    categoryNames: product.category_names ?? [],
  })) return true;
  if (isCustomizableBouquet({
    slug: product.slug,
    category_slugs: product.category_slugs,
    category_names: product.category_names,
  })) return true;
  if (Array.isArray(product.size_norm) && product.size_norm.length > 1) return true;
  if (product.product_type === "variable" || !!product.is_virtual_group) return true;
  return false;
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

const Skeleton = () => (
  <section aria-label="Recommended products loading" className="w-full bg-background">
    <div className="mx-auto w-full max-w-[1280px] px-4 py-16 sm:px-6 sm:py-20 md:px-8 md:py-24">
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

// ─── Component ────────────────────────────────────────────────────────────────

const RecommendedProducts = () => {
  // Pull Halloween animatronics products for the Featured Products row.
  const { rows, loading } = useDbProducts({
    category: "halloween-animatronics",
    includeChildren: true,
    sort: "featured",
    perPage: 8,
  });
  const { addItem } = useCart();
  const { active: halloweenOn } = useHalloweenSeason();
  const xmasOn = useChristmasSeason().active;

  if (loading && rows.length === 0) return <Skeleton />;
  if (rows.length === 0) return null;

  const items = rows.slice(0, 8);

  return (
    <section
      aria-labelledby="recommended-products-heading"
      className="w-full bg-background"
    >
      <div className="mx-auto w-full max-w-[1280px] px-4 py-16 sm:px-6 sm:py-20 md:px-8 md:py-24">

        <div className="mb-8 flex flex-col items-start gap-3 sm:mb-10">
          <span className="eyebrow text-foreground/70">Shop animatronics</span>
          <h2
            id="recommended-products-heading"
            className="font-display text-[28px] font-semibold leading-[1.05] tracking-[-0.02em] text-foreground sm:text-[36px] md:text-[44px]"
          >
            Featured Products
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4 md:gap-x-6">
          {items.map((product) => {
            const image = product.main_image_url ?? "";
            const priceLabel = resolveDisplayPrice(product);
            const numericPrice =
              (product.sale_price && Number(product.sale_price) > 0
                ? Number(product.sale_price)
                : null) ??
              Number(product.regular_price ?? 0) ??
              Number(product.price ?? 0) ??
              0;
            const callToOrder = isCallToOrder(product.slug);
            const needsChoice = requiresProductChoice(product);

            return (
              <div
                key={product.woo_id}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-foreground/10 bg-card
                  shadow-[0_2px_4px_-2px_rgba(15,23,42,0.06),0_12px_28px_-18px_rgba(15,23,42,0.18)]
                  transition-all duration-300
                  hover:-translate-y-1 hover:border-foreground/20
                  hover:shadow-[0_8px_16px_-6px_rgba(15,23,42,0.1),0_24px_48px_-20px_rgba(15,23,42,0.28)]"
              >
                {/* Image */}
                <Link
                  to={`/product/${product.slug}`}
                  aria-label={`View ${product.name}`}
                  className="relative block overflow-hidden border-b border-foreground/10 bg-white"
                >
                  <div className="relative aspect-square w-full overflow-hidden">
                    {image && (
                      <img
                        src={proxifyImageUrl(image)}
                        alt={product.name}
                        loading="lazy"
                        decoding="async"
                        width={1250}
                        height={1250}
                        onError={(e) => {
                          const fallback = imageFallbackUrl(image);
                          if (fallback && e.currentTarget.src !== fallback) {
                            e.currentTarget.src = fallback;
                          }
                        }}
                        className="absolute inset-0 h-full w-full object-contain p-6
                          transition-transform duration-500 ease-out group-hover:scale-[1.04]
                          motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                      />
                    )}
                  </div>
                </Link>

                {/* Info */}
                <div className="flex flex-1 flex-col gap-2 p-4">
                  <Link to={`/product/${product.slug}`} className="block">
                    <h3 className="line-clamp-2 min-h-[2.6em] text-[14px] font-semibold leading-snug text-foreground transition-colors group-hover:text-[hsl(var(--logo-purple))]">
                      {product.name}
                    </h3>
                  </Link>

                  {/* Price */}
                  <p className="text-[15px] font-bold text-foreground">{priceLabel}</p>

                  {/* CTA — three mutually exclusive states */}
                  {callToOrder ? (
                    <a
                      href={CALL_TO_ORDER_PHONE_TEL}
                      className="mt-2 inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full
                        bg-foreground text-[12px] font-bold uppercase tracking-[0.1em] text-background
                        shadow-[0_6px_16px_-8px_rgba(15,23,42,0.45)]
                        transition-all hover:bg-foreground/90
                        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30 focus-visible:ring-offset-2"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      Call to order
                    </a>
                  ) : needsChoice ? (
                    <Link
                      to={`/product/${product.slug}`}
                      className="mt-2 inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full
                        bg-foreground text-[12px] font-bold uppercase tracking-[0.1em] text-background
                        shadow-[0_6px_16px_-8px_rgba(15,23,42,0.45)]
                        transition-all hover:bg-foreground/90
                        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30 focus-visible:ring-offset-2"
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
                      className={`mt-2 inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full text-[12px] font-bold uppercase tracking-[0.1em] ${
                        xmasOn
                          ? "xm-atc"
                          : halloweenOn
                          ? "hw-atc"
                          : `bg-sage text-sage-foreground
                            shadow-[0_6px_16px_-8px_hsl(var(--sage)/0.55)]
                            transition-all hover:bg-sage/90 hover:shadow-[0_10px_22px_-10px_hsl(var(--sage)/0.7)]
                            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage/50 focus-visible:ring-offset-2`
                      }`}
                    >
                      {xmasOn ? (
                        <ChristmasAddToCartContent />
                        ) : halloweenOn ? (
                        <HalloweenAddToCartContent />
                      ) : (
                        <><ShoppingBag className="h-3.5 w-3.5" /> Add to cart</>
                      )}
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
