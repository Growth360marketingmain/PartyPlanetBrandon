import { Link } from "react-router-dom";
import { ShoppingBag, Heart, Layers, Phone } from "lucide-react";
import { useState } from "react";
import type { Product } from "@/lib/woo";
import { useCart, isMylarBalloon, prefetchProductBySlug } from "@/lib/woo";
import { cn } from "@/lib/utils";
import { Stars } from "./Stars";
import { StockBadge } from "./StockBadge";
import {
  isCallToOrder,
  CALL_TO_ORDER_PHONE_TEL,
} from "@/config/callToOrderProducts";
import { isCustomizableBouquet } from "@/lib/bouquet-customizer";

interface ProductCardProps {
  product: Product;
  showCategory?: boolean;
  priority?: boolean;
  className?: string;
  index?: number;
  /** Live stock override pushed in by parent listening to realtime updates. */
  liveStockQuantity?: number | null;
  liveStockStatus?: string | null;
}

export const ProductCard = ({
  product,
  showCategory = true,
  priority = false,
  className,
  index = 0,
  liveStockQuantity,
  liveStockStatus,
}: ProductCardProps) => {
  const { addItem } = useCart();
  const [wished, setWished] = useState(false);
  const effectivePrice = product.salePrice ?? product.price;
  const sizes = product.sizes ?? [];
  const sizeBadge =
    product.matchedSize ??
    (sizes.length === 1 ? sizes[0] : sizes.length > 1 ? `${sizes.length} sizes` : undefined);

  const stop = (e: React.MouseEvent | React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const warm = () => prefetchProductBySlug(product.slug);

  const isVirtualGroup = !!product.isVirtualGroup;
  const callToOrder = isCallToOrder(product.slug);
  const needsCustomization = isCustomizableBouquet(product as any);
  const hasMultipleSizes = (product.sizes?.length ?? 0) > 1;
  const isMylar = isMylarBalloon(product as any);
  const requiresChoice = isVirtualGroup || needsCustomization || hasMultipleSizes || isMylar;

  const effectiveStockQty =
    liveStockQuantity !== undefined ? liveStockQuantity : product.stockQuantity ?? null;
  const effectiveStockStatus = liveStockStatus ?? (product.inStock ? "instock" : "outofstock");
  const isSoldOut =
    effectiveStockStatus === "outofstock" ||
    (effectiveStockQty != null && effectiveStockQty <= 0);

  // When a card is shown under a size-filtered listing (e.g. /shop/.../5-inch
  // or ?f_size_norm=5%20inch), pre-select that size on the PDP so the user
  // lands on the matching variation/SKU/price/stock with no extra clicks.
  const pdpHref = product.matchedSize
    ? `/product/${product.slug}?size=${encodeURIComponent(product.matchedSize)}`
    : `/product/${product.slug}`;

  const handleAdd = (e: React.MouseEvent) => {
    stop(e);
    if (isVirtualGroup) return; // navigation handled via the surrounding Link
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.images[0],
      price: effectivePrice,
      quantity: 1,
    });
  };

  return (
    <div
      className={cn(
        "group flex h-full flex-col",
        className,
      )}
      onMouseEnter={warm}
      onFocus={warm}
      onTouchStart={warm}
    >
      <Link
        to={pdpHref}
        aria-label={`View ${product.name}`}
        className="relative block overflow-hidden bg-stone-100"
      >
        <button
          type="button"
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          onClick={(e) => {
            stop(e);
            setWished((w) => !w);
          }}
          className={cn(
            "absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-foreground/55 ring-1 ring-foreground/5 backdrop-blur-sm opacity-0 transition-all duration-300 group-hover:opacity-100 hover:scale-105 hover:text-badge-red focus-visible:opacity-100",
            wished && "text-badge-red",
          )}
        >
          <Heart className={cn("h-4 w-4", wished && "fill-current")} />
        </button>
        <div className="relative aspect-[3/4] w-full overflow-hidden bg-stone-100">
          <img
            src={product.images[0]}
            alt={product.name}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            width={1250}
            height={1666}
            className="absolute inset-0 h-full w-full object-contain p-6 transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
          />
          {/* Quick-add reveal */}
          {!isSoldOut && (
            <div className="pointer-events-none absolute inset-x-3 bottom-3 translate-y-2 opacity-0 transition-all duration-500 ease-out group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100">
              {callToOrder ? (
                <a
                  href={CALL_TO_ORDER_PHONE_TEL}
                  onClick={stop}
                  className="flex h-11 w-full items-center justify-center gap-1.5 bg-white/95 text-[10px] font-bold uppercase tracking-[0.22em] text-foreground backdrop-blur-sm shadow-[0_8px_24px_-12px_rgba(15,23,42,0.25)] transition-colors hover:bg-foreground hover:text-background"
                >
                  <Phone className="h-3.5 w-3.5" />
                  Call to order
                </a>
              ) : requiresChoice ? (
                <Link
                  to={pdpHref}
                  onClick={stop}
                  className="flex h-11 w-full items-center justify-center gap-1.5 bg-white/95 text-[10px] font-bold uppercase tracking-[0.22em] text-foreground backdrop-blur-sm shadow-[0_8px_24px_-12px_rgba(15,23,42,0.25)] transition-colors hover:bg-foreground hover:text-background"
                >
                  <Layers className="h-3.5 w-3.5" />
                  Choose options
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={handleAdd}
                  className="flex h-11 w-full items-center justify-center gap-1.5 bg-white/95 text-[10px] font-bold uppercase tracking-[0.22em] text-foreground backdrop-blur-sm shadow-[0_8px_24px_-12px_rgba(15,23,42,0.25)] transition-colors hover:bg-foreground hover:text-background"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  Quick add
                </button>
              )}
            </div>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-1.5 pt-5">
        {showCategory && !product.matchedSize && (
          <p className="min-h-[14px] text-[10px] font-semibold uppercase tracking-[0.28em] text-foreground/40">
            {product.categoryLabel || "\u00A0"}
          </p>
        )}
        <Link to={pdpHref} className="block">
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-editorial line-clamp-2 min-h-[2.4em] text-[17px] font-normal leading-snug tracking-[-0.005em] text-foreground transition-colors group-hover:text-foreground/70">
              {product.name}
            </h3>
            <span className="shrink-0 pt-[3px] text-[13.5px] font-light text-foreground/70 tabular-nums">
              ${effectivePrice.toFixed(2)}
            </span>
          </div>
        </Link>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5">
          {sizeBadge && (
            <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-foreground/45">
              {sizeBadge}
            </span>
          )}
          {product.rating > 0 && (
            <Stars rating={product.rating} size={12} />
          )}
          <StockBadge
            quantity={effectiveStockQty}
            manageStock={product.manageStock ?? effectiveStockQty != null}
          />
        </div>
        {isSoldOut && (
          <span className="mt-2 inline-flex w-fit items-center text-[10px] font-bold uppercase tracking-[0.28em] text-foreground/50">
            Sold out
          </span>
        )}
      </div>
    </div>
  );
};

export default ProductCard;