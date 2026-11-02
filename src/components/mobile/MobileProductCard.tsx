import { Link } from "react-router-dom";
import { Layers, Phone } from "lucide-react";
import type { Product } from "@/lib/woo";
import { useCart, isMylarBalloon, prefetchProductBySlug } from "@/lib/woo";
import { cn } from "@/lib/utils";
import { ProductImage } from "@/components/shop/ProductImage";
import {
  isCallToOrder,
  CALL_TO_ORDER_PHONE_TEL,
} from "@/config/callToOrderProducts";
import { isCustomizableBouquet } from "@/lib/bouquet-customizer";
import { useHalloweenSeason } from "@/lib/season/halloween";
import { useChristmasSeason } from "@/lib/season/christmas";
import { ChristmasAddToCartContent } from "@/components/christmas/ChristmasCartButton";
import { HalloweenAddToCartContent } from "@/components/halloween/PumpkinIcon";

interface Props {
  product: Product;
  priority?: boolean;
  liveStockQuantity?: number | null;
  liveStockStatus?: string | null;
}

/**
 * Compact 2-column product card tuned for mobile shoppers.
 *
 * Differences from the desktop ProductCard:
 * - 1:1 image, no hover-lift, no wishlist button (saves taps + clutter)
 * - No category eyebrow, no star rating row, no size badge
 * - Single inline stock line, compact full-width primary action
 */
export const MobileProductCard = ({
  product,
  priority,
  liveStockQuantity,
  liveStockStatus,
}: Props) => {
  const { addItem } = useCart();
  const { active: halloweenOn } = useHalloweenSeason();
  const xmasOn = useChristmasSeason().active;
  const effectivePrice = product.salePrice ?? product.price;
  const callToOrder = isCallToOrder(product.slug);
  const needsCustomization = isCustomizableBouquet(product as any);
  const hasMultipleSizes = (product.sizes?.length ?? 0) > 1;
  const isMylar = isMylarBalloon(product as any);
  const isVirtualGroup = !!product.isVirtualGroup;
  const requiresChoice =
    isVirtualGroup || needsCustomization || hasMultipleSizes || isMylar;

  const effectiveStockQty =
    liveStockQuantity !== undefined
      ? liveStockQuantity
      : product.stockQuantity ?? null;
  const effectiveStockStatus =
    liveStockStatus ?? (product.inStock ? "instock" : "outofstock");
  // WooCommerce's stock status is authoritative: a product that Woo reports as
  // "instock" stays buyable even when the counter is 0/blank (unmanaged stock,
  // backorders, aggregate variation counts).
  const isSoldOut = effectiveStockStatus === "outofstock";
  const lowStock =
    !isSoldOut && effectiveStockQty != null && effectiveStockQty > 0 && effectiveStockQty <= 3;

  const pdpHref = product.matchedSize
    ? `/product/${product.slug}?size=${encodeURIComponent(product.matchedSize)}`
    : `/product/${product.slug}`;

  const stop = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleAdd = (e: React.MouseEvent) => {
    stop(e);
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
      onTouchStart={() => prefetchProductBySlug(product.slug)}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-header-border/60 bg-card shadow-[0_1px_2px_rgba(15,30,25,0.04)] transition-shadow active:shadow-[0_4px_14px_-4px_rgba(15,30,25,0.16)]"
    >
      <Link
        to={pdpHref}
        aria-label={`View ${product.name}`}
        className="relative block bg-white"
      >
        <div className="relative aspect-square w-full overflow-hidden bg-[hsl(0_0%_98%)]">
          <ProductImage
            src={product.images[0]}
            alt={product.name}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            width={800}
            height={800}
            sizes="(max-width: 480px) 46vw, 240px"
            className="absolute inset-0"
            imgClassName="absolute inset-0 h-full w-full object-contain p-3"
          />
          {product.salePrice && product.salePrice < product.price && (
            <span className="absolute left-2 top-2 rounded-full bg-badge-red px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-white shadow-sm">
              Sale
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-1.5 px-3 pb-3 pt-2.5">
        <Link to={pdpHref} className="block">
          <h3 className="font-product-title line-clamp-2 min-h-[2.4em] text-[13px] font-medium leading-snug tracking-[-0.01em] text-foreground">
            {product.name}
          </h3>
        </Link>

        <div className="flex items-baseline gap-1.5">
          <span className="text-[15px] font-bold text-foreground tabular-nums">
            ${effectivePrice.toFixed(2)}
          </span>
          {product.salePrice && product.salePrice < product.price && (
            <span className="text-[11px] text-foreground/45 line-through tabular-nums">
              ${product.price.toFixed(2)}
            </span>
          )}
        </div>

        {(isSoldOut || lowStock) && (
          <p
            className={cn(
              "text-[10.5px] font-bold uppercase tracking-[0.1em]",
              isSoldOut ? "text-foreground/45" : "text-badge-red",
            )}
          >
            {isSoldOut ? "Sold out" : `Only ${effectiveStockQty} left`}
          </p>
        )}
        {!isSoldOut && !lowStock && (
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-sage">
            In stock
          </p>
        )}

        {isSoldOut ? (
          <button
            type="button"
            disabled
            className="mt-1 inline-flex h-11 w-full cursor-not-allowed items-center justify-center rounded-full bg-foreground/12 text-[12px] font-bold uppercase tracking-[0.08em] text-foreground/50"
          >
            Sold out
          </button>
        ) : callToOrder ? (
          <a
            href={CALL_TO_ORDER_PHONE_TEL}
            onClick={stop}
            className="mt-1 inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full text-[12px] font-bold uppercase tracking-[0.08em] text-white shadow-[0_6px_14px_-6px_rgba(15,30,60,0.45)]"
            style={{ background: "var(--gradient-primary)" }}
          >
            <Phone className="h-3.5 w-3.5" />
            Call
          </a>
        ) : requiresChoice ? (
          <Link
            to={pdpHref}
            className="mt-1 inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full border border-sage/40 bg-white text-[12px] font-bold uppercase tracking-[0.08em] text-sage active:bg-sage-soft/60"
          >
            <Layers className="h-3.5 w-3.5" />
            Choose options
          </Link>
        ) : (
          <button
            type="button"
            onClick={handleAdd}
            className={cn(
              "mt-1 inline-flex h-11 w-full items-center justify-center rounded-full text-[12.5px] font-extrabold uppercase tracking-[0.08em] text-white",
              xmasOn
                ? "xm-atc"
                : halloweenOn
                ? "hw-atc"
                : "shadow-[0_6px_14px_-6px_hsl(var(--sage)/0.55)] active:translate-y-[1px]",
            )}
            style={xmasOn || halloweenOn ? undefined : { background: "var(--gradient-sage)" }}
          >
            {xmasOn ? <ChristmasAddToCartContent label="Add" compact /> : halloweenOn ? <HalloweenAddToCartContent label="Add" compact /> : "Add"}
          </button>
        )}
      </div>
    </div>
  );
};

export default MobileProductCard;