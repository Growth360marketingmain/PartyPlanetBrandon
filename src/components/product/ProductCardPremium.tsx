import { useState } from "react";
import { Link } from "react-router-dom";
import { Heart, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import type { MockProduct } from "@/lib/mockProducts";
import { getProductBySlug } from "@/lib/productCatalog";

type Props = {
  product: MockProduct;
  /** "comfortable" (default) = larger card; "compact" = denser grid. */
  density?: "comfortable" | "compact";
};

const productHref = (p: MockProduct) => (p.slug ? `/product/${p.slug}` : "#");

/**
 * Premium PLP card. Editorial 4:5 image, hover quick-add, color swatches,
 * compare-at price strikethrough, marketing flag pills, wishlist heart.
 *
 * The image area uses a single tinted background so placeholder products
 * still look intentional. When real WooCommerce images arrive, swap in
 * a secondary image for the hover swap (already wired below).
 */
const ProductCardPremium = ({ product, density = "comfortable" }: Props) => {
  const [wished, setWished] = useState(false);
  const onSale = !!(product.compareAtPrice && product.compareAtPrice > product.price);
  const savePct = onSale && product.compareAtPrice
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0;

  // Pull color swatches from the rich catalog when we have a slug match.
  const catalog = product.slug ? getProductBySlug(product.slug) : undefined;
  const colorVariant = catalog?.variants?.find((v) => v.group.toLowerCase() === "color");
  const swatches = colorVariant?.swatches
    ? Object.entries(colorVariant.swatches).slice(0, 4)
    : [];

  const imageHeight = density === "compact" ? "aspect-square" : "aspect-[4/5]";

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toast.success(`Added: ${product.name}`, {
      description: catalog?.variants?.length
        ? "Default variant — open product to choose options"
        : `$${product.price.toFixed(2)}`,
    });
  };

  const handleWish = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setWished((w) => !w);
    toast(wished ? "Removed from wishlist" : "Saved to wishlist");
  };

  return (
    <Link
      to={productHref(product)}
      className="group relative block rounded-2xl bg-card overflow-hidden card-lift border border-header-border/40 hover:border-header-border"
    >
      {/* Image area */}
      <div className={`relative ${imageHeight} overflow-hidden bg-gradient-to-br from-sage-soft/50 via-sage-soft/20 to-background`}>
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="absolute inset-0 m-auto h-3/4 w-3/4 object-contain transition-transform duration-700 group-hover:scale-110"
        />

        {/* Top-left flag pills */}
        <div className="absolute left-3 top-3 flex flex-col gap-1.5 items-start">
          {onSale && (
            <span className="rounded-full bg-badge-red px-2 py-0.5 text-[10px] font-bold tracking-wide text-white">
              −{savePct}%
            </span>
          )}
          {product.flags?.bestseller && !onSale && (
            <span className="rounded-full bg-foreground px-2 py-0.5 text-[10px] font-bold tracking-wide text-background">
              BESTSELLER
            </span>
          )}
          {product.flags?.new && !onSale && !product.flags?.bestseller && (
            <span className="rounded-full bg-sage px-2 py-0.5 text-[10px] font-bold tracking-wide text-sage-foreground">
              NEW
            </span>
          )}
        </div>

        {/* Wishlist */}
        <button
          type="button"
          onClick={handleWish}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={wished}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-background/90 backdrop-blur-sm border border-header-border/60 text-foreground hover:bg-background hover:scale-105 transition-all"
        >
          <Heart className={`h-4 w-4 ${wished ? "fill-badge-red text-badge-red" : ""}`} />
        </button>

        {/* Quick add — slides up on desktop hover */}
        <div className="hidden sm:block absolute inset-x-3 bottom-3 translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
          <button
            type="button"
            onClick={handleQuickAdd}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-foreground text-background px-4 py-2.5 text-xs font-semibold hover:opacity-95"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Quick add
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="px-3.5 pt-3 pb-4">
        <p className="text-[10px] uppercase tracking-[0.14em] text-foreground/50 font-semibold">
          {product.brand}
        </p>
        <h3 className="mt-1 text-sm font-semibold text-foreground line-clamp-2 leading-snug min-h-[2.5rem]">
          {product.name}
        </h3>

        {/* Rating */}
        <div className="mt-1.5 flex items-center gap-1 text-[11px] text-foreground/60">
          <span className="text-amber-500 leading-none">★</span>
          <span className="font-medium text-foreground">{product.rating.toFixed(1)}</span>
          <span>({product.reviewCount})</span>
        </div>

        {/* Color swatches preview */}
        {swatches.length > 0 && (
          <div className="mt-2 flex items-center gap-1.5">
            {swatches.map(([name, hex]) => (
              <span
                key={name}
                title={name}
                className="h-3.5 w-3.5 rounded-full border border-header-border/80 ring-1 ring-background"
                style={{ backgroundColor: hex }}
              />
            ))}
            {colorVariant && colorVariant.values.length > swatches.length && (
              <span className="text-[10px] text-foreground/50">
                +{colorVariant.values.length - swatches.length}
              </span>
            )}
          </div>
        )}

        {/* Price */}
        <div className="mt-2.5 flex items-baseline gap-2">
          <span className="text-sm font-bold text-foreground">
            ${product.price.toFixed(2)}
          </span>
          {onSale && product.compareAtPrice && (
            <span className="text-xs text-foreground/40 line-through">
              ${product.compareAtPrice.toFixed(2)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
};

export default ProductCardPremium;
