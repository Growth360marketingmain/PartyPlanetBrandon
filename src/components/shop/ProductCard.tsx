import { Link } from "react-router-dom";
import { ShoppingBag, Heart, Layers, Phone, Ghost } from "lucide-react";

import type { Product } from "@/lib/woo";
import { useCart, isMylarBalloon, prefetchProductBySlug } from "@/lib/woo";
import { cn } from "@/lib/utils";
import { Stars } from "./Stars";
import { ProductImage } from "./ProductImage";
import { StockBadge } from "./StockBadge";
import {
  isCallToOrder,
  CALL_TO_ORDER_PHONE_TEL,
} from "@/config/callToOrderProducts";
import { isCustomizableBouquet } from "@/lib/bouquet-customizer";
import { useFavorite } from "@/lib/product-memory";
import { useHalloweenSeason } from "@/lib/season/halloween";
import { useChristmasSeason } from "@/lib/season/christmas";
import { ChristmasAddToCartContent } from "@/components/christmas/ChristmasCartButton";
import { HalloweenAddToCartContent } from "@/components/halloween/PumpkinIcon";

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
  const halloweenOn = useHalloweenSeason().active;
  const xmasOn = useChristmasSeason().active;
  const isHalloweenItem = /halloween|costume|animatronic|spooky|skelet|zombie|witch|vampire/i.test(
    `${product.name} ${(product.categorySlugs ?? []).join(" ")} ${product.category ?? ""}`,
  );
  const effectivePrice = product.salePrice ?? product.price;
  const { isFavorite: wished, toggle: toggleWished } = useFavorite({
    slug: product.slug,
    name: product.name,
    image: product.images[0] ?? "",
    price: effectivePrice,
    compareAtPrice: product.salePrice ? product.price : null,
  });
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
  // Woo's stock status wins: if Woo says "instock", the product stays buyable
  // even when the count is 0/blank (unmanaged stock, backorders, aggregates).
  const isSoldOut = effectiveStockStatus === "outofstock";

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
      image: product.images[0] ?? "",
      price: effectivePrice,
      quantity: 1,
      category: product.category,
      categorySlugs: product.categorySlugs,
    });
  };

  return (
    <div
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-xl border border-header-border/70 bg-card shadow-[0_1px_2px_rgba(15,30,25,0.04),0_10px_24px_-18px_rgba(15,30,25,0.18)] transition-all duration-500 ease-pop hover:-translate-y-1 hover:border-sage/35 hover:shadow-[0_4px_10px_-4px_rgba(15,30,25,0.08),0_28px_56px_-24px_rgba(15,30,25,0.30)]",
        className,
      )}
      onMouseEnter={warm}
      onFocus={warm}
      onTouchStart={warm}
    >
      <Link
        to={pdpHref}
        aria-label={`View ${product.name}`}
        className="relative block overflow-hidden bg-white"
      >
        <button
          type="button"
          aria-label={wished ? "Remove from saved items" : "Save for later"}
          onClick={(e) => {
            stop(e);
            toggleWished();
          }}
          className={cn(
            "absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-card/95 text-foreground/70 ring-1 ring-foreground/10 backdrop-blur-sm transition-all duration-300 hover:scale-110 hover:text-badge-red",
            wished && "text-badge-red",
          )}
        >
          <Heart className={cn("h-4 w-4", wished && "fill-current")} />
        </button>
        {halloweenOn && isHalloweenItem && (
          <span className="absolute left-3 top-3 z-10 inline-flex items-center gap-1 rounded-full bg-hw-bg/90 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-hw-orange ring-1 ring-hw-orange/40">
            <Ghost aria-hidden className="h-3 w-3" /> Halloween
          </span>
        )}
        <div className="relative aspect-square w-full overflow-hidden bg-white p-3">
          <ProductImage
            src={product.images[0]}
            alt={product.name}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            width={1250}
            height={1250}
            sizes="(min-width: 1280px) 22vw, (min-width: 1024px) 28vw, (min-width: 640px) 45vw, 92vw"
            className="absolute inset-0"
            imgClassName="absolute inset-0 h-full w-full object-contain p-3 transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-4">
        {showCategory && !product.matchedSize && (
          <p className="min-h-[14px] text-[10.5px] font-bold uppercase tracking-[0.14em] text-foreground/45">
            {product.categoryLabel || "\u00A0"}
          </p>
        )}
        <Link to={pdpHref} className="block">
          <h3 className="font-product-title line-clamp-2 min-h-[2.6em] text-[15px] font-medium leading-snug tracking-[-0.012em] text-foreground transition-colors group-hover:text-sage">
            {product.name}
          </h3>
        </Link>
        <div className="min-h-[22px]">
          {sizeBadge && (
            <span className="inline-flex w-fit items-center rounded-full bg-sage-soft/70 px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.12em] text-foreground/70">
              {sizeBadge}
            </span>
          )}
        </div>
        <div className="min-h-[16px]">
          <Stars rating={product.rating} size={13} />
        </div>
        <p className="text-[15px] font-bold text-foreground tabular-nums">
          ${effectivePrice.toFixed(2)}
        </p>
        <div className="min-h-[20px]">
          <StockBadge
            quantity={effectiveStockQty}
            manageStock={product.manageStock ?? effectiveStockQty != null}
            inStock={!isSoldOut}
          />
        </div>
        {isSoldOut ? (
          <button
            type="button"
            disabled
            aria-disabled="true"
            className="mt-auto inline-flex h-11 w-full cursor-not-allowed items-center justify-center gap-1.5 rounded-full bg-foreground/15 text-[12px] font-bold uppercase tracking-[0.1em] text-foreground/50"
          >
            Sold out
          </button>
        ) : callToOrder ? (
          <a
            href={CALL_TO_ORDER_PHONE_TEL}
            onClick={stop}
            className="mt-auto inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full text-[12px] font-bold uppercase tracking-[0.1em] text-white shadow-[0_8px_18px_-8px_rgba(15,30,60,0.45)] transition-all hover:-translate-y-0.5 hover:shadow-[0_12px_22px_-8px_rgba(15,30,60,0.55)]"
            style={{ background: "var(--gradient-primary)" }}
          >
            <Phone className="h-3.5 w-3.5" />
            Call to order
          </a>
        ) : requiresChoice ? (
          <Link
            to={pdpHref}
            className="mt-auto inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full border border-sage/30 bg-white text-[12px] font-bold uppercase tracking-[0.1em] text-sage shadow-[0_4px_12px_-6px_rgba(15,30,60,0.18)] transition-all hover:-translate-y-0.5 hover:border-sage hover:bg-sage-soft/60 hover:shadow-[0_10px_20px_-8px_rgba(15,30,60,0.22)]"
          >
            <Layers className="h-3.5 w-3.5" />
            Choose options
          </Link>
        ) : (
          <button
            type="button"
            onClick={handleAdd}
            className={cn(
              "mt-auto inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full text-[12px] font-bold uppercase tracking-[0.1em] text-white",
              xmasOn
                ? "xm-atc"
                : halloweenOn
                ? "hw-atc"
                : "shadow-[0_8px_18px_-8px_hsl(var(--sage)/0.55)] transition-all hover:-translate-y-0.5 hover:shadow-[0_12px_24px_-10px_hsl(var(--sage)/0.7)]",
            )}
            style={xmasOn || halloweenOn ? undefined : { background: "var(--gradient-sage)" }}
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
};

export default ProductCard;