import { fulfillmentBadge } from "@/lib/fulfillment-badge";
import { Link } from "react-router-dom";
import { useState } from "react";
import { Heart, Minus, Phone, Plus, ShoppingBag, Layers } from "lucide-react";
import type { Product } from "@/lib/woo";
import { useCart, isMylarBalloon } from "@/lib/woo";
import { useProductHoverPrefetch } from "@/hooks/useProductHoverPrefetch";
import { ProductImage } from "@/components/shop/ProductImage";
import { Stars } from "@/components/shop/Stars";
import { StockBadge } from "@/components/shop/StockBadge";
import { isCustomizableBouquet } from "@/lib/bouquet-customizer";
import { useFavorite } from "@/lib/product-memory";
import {
  isCallToOrder,
  CALL_TO_ORDER_PHONE_TEL,
} from "@/config/callToOrderProducts";
import { cn } from "@/lib/utils";
import { useHalloweenSeason } from "@/lib/season/halloween";
import { useChristmasSeason } from "@/lib/season/christmas";
import { ChristmasAddToCartContent } from "@/components/christmas/ChristmasCartButton";
import { HalloweenAddToCartContent } from "@/components/halloween/PumpkinIcon";

type Props = {
  product: Product;
  variant?: "grid" | "list";
  priority?: boolean;
};

/** Card + row product tile for the v2 shop page. */
export const ShopProductCard = ({ product, variant = "grid", priority }: Props) => {
  const { addItem } = useCart();
  const { active: halloweenOn } = useHalloweenSeason();
  const xmasOn = useChristmasSeason().active;
  const [qty, setQty] = useState(1);

  const effectivePrice = product.salePrice ?? product.price;
  const { isFavorite: wished, toggle: toggleWished } = useFavorite({
    slug: product.slug,
    name: product.name,
    image: product.images[0] ?? "",
    price: effectivePrice,
    compareAtPrice: product.salePrice ? product.price : null,
  });
  const pdpHref = product.matchedSize
    ? `/product/${product.slug}?size=${encodeURIComponent(product.matchedSize)}`
    : `/product/${product.slug}`;

  const isVirtualGroup = !!product.isVirtualGroup;
  const callToOrder = isCallToOrder(product.slug);
  const needsCustomization = isCustomizableBouquet(product as any);
  const hasMultipleSizes = (product.sizes?.length ?? 0) > 1;
  const isMylar = isMylarBalloon(product as any);
  const requiresChoice = isVirtualGroup || needsCustomization || hasMultipleSizes || isMylar;

  const stockQty = product.stockQuantity ?? null;
  // Woo's stock status wins — a 0/blank counter on an "instock" product
  // (unmanaged stock, backorders, aggregated variations) is still buyable.
  const isSoldOut = !product.inStock;

  const warm = useProductHoverPrefetch(product.slug);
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
      quantity: qty,
      category: product.category,
      categorySlugs: product.categorySlugs,
    });
  };

  const QtyStepper = (
    <div className={cn(
      "inline-flex h-11 items-center rounded-full border bg-white shadow-sm",
      halloweenOn ? "hw-qty border-hw-orange/40" : "border-header-border",
    )}>
      <button
        type="button"
        onClick={(e) => {
          stop(e);
          setQty((q) => Math.max(1, q - 1));
        }}
        aria-label="Decrease quantity"
        className="inline-flex h-full w-10 items-center justify-center rounded-l-full text-foreground/60 transition-colors hover:text-foreground"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span className="min-w-[28px] text-center text-[13px] font-semibold tabular-nums">
        {qty}
      </span>
      <button
        type="button"
        onClick={(e) => {
          stop(e);
          setQty((q) => q + 1);
        }}
        aria-label="Increase quantity"
        className="inline-flex h-full w-10 items-center justify-center rounded-r-full text-foreground/60 transition-colors hover:text-foreground"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );

  const PrimaryAction = isSoldOut ? (
    <button
      type="button"
      disabled
      className="inline-flex h-11 w-full cursor-not-allowed items-center justify-center gap-1.5 rounded-full bg-foreground/15 text-[12px] font-bold uppercase tracking-[0.1em] text-foreground/50"
    >
      Sold out
    </button>
  ) : callToOrder ? (
    <a
      href={CALL_TO_ORDER_PHONE_TEL}
      onClick={stop}
      className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full text-[12px] font-bold uppercase tracking-[0.1em] text-white shadow-[0_8px_18px_-8px_rgba(15,30,60,0.45)] transition-all hover:-translate-y-0.5"
      style={{ background: "var(--gradient-primary)" }}
    >
      <Phone className="h-3.5 w-3.5" />
      Call to order
    </a>
  ) : requiresChoice ? (
    <Link
      to={pdpHref}
      className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full border border-sage/30 bg-white text-[12px] font-bold uppercase tracking-[0.1em] text-sage shadow-sm transition-all hover:-translate-y-0.5 hover:border-sage hover:bg-sage-soft/60"
    >
      <Layers className="h-3.5 w-3.5" />
      {needsCustomization ? "Customize" : "View product"}
    </Link>
  ) : (
    <button
      type="button"
      onClick={handleAdd}
      className={cn(
        "inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full text-[12px] font-bold uppercase tracking-[0.1em] text-white",
        xmasOn
          ? "xm-atc"
          : halloweenOn
          ? "hw-atc"
          : "shadow-[0_8px_18px_-8px_hsl(var(--sage)/0.55)] transition-all hover:-translate-y-0.5",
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
  );

  const WishlistBtn = (
    <button
      type="button"
      aria-label={wished ? "Remove from saved items" : "Save for later"}
      onClick={(e) => {
        stop(e);
        toggleWished();
      }}
      className={cn(
        "inline-flex h-9 w-9 items-center justify-center rounded-full bg-card/95 text-foreground/70 ring-1 ring-foreground/10 backdrop-blur-sm transition-all hover:scale-110 hover:text-badge-red",
        wished && "text-badge-red",
      )}
    >
      <Heart className={cn("h-4 w-4", wished && "fill-current")} />
    </button>
  );

  // ---------- LIST VARIANT ----------
  if (variant === "list") {
    return (
      <div
        className="group flex gap-4 rounded-2xl border border-header-border/70 bg-card p-3 shadow-[0_1px_2px_rgba(15,30,25,0.04)] transition-all hover:border-sage/35 hover:shadow-[0_10px_30px_-18px_rgba(15,30,25,0.25)] sm:p-4"
        {...warm}
      >
        <Link
          to={pdpHref}
          className="relative block aspect-square w-28 shrink-0 overflow-hidden rounded-xl bg-white sm:w-40 md:w-48"
        >
          <ProductImage
            src={product.images[0]}
            alt={product.name}
            loading={priority ? "eager" : "lazy"}
            sizes="200px"
            className="absolute inset-0"
            imgClassName="absolute inset-0 h-full w-full object-contain p-2"
          />
        </Link>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              {product.categoryLabel && (
                <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-foreground/45">
                  {product.categoryLabel}
                </p>
              )}
              <Link to={pdpHref}>
                <h3 className="line-clamp-2 text-[15px] font-medium leading-snug tracking-[-0.012em] text-foreground transition-colors hover:text-sage sm:text-[16px]">
                  {product.name}
                </h3>
              </Link>
            </div>
            {WishlistBtn}
          </div>
          <p className="text-[11px] font-medium text-muted-foreground">{fulfillmentBadge(product)}</p>
          <Stars rating={product.rating} size={13} />
          <p className="text-[16px] font-bold text-foreground tabular-nums">
            ${effectivePrice.toFixed(2)}
          </p>
          <p className="line-clamp-2 hidden text-[13px] text-foreground/60 md:block">
            {product.shortDescription || ""}
          </p>
          <StockBadge quantity={stockQty} manageStock={product.manageStock ?? stockQty != null} inStock={!isSoldOut} />
          <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
            {!isSoldOut && !callToOrder && !requiresChoice && QtyStepper}
            <div className="min-w-[160px] flex-1">{PrimaryAction}</div>
          </div>
        </div>
      </div>
    );
  }

  // ---------- GRID VARIANT ----------
  return (
    <div
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-header-border/70 bg-card shadow-[0_1px_2px_rgba(15,30,25,0.04),0_10px_24px_-18px_rgba(15,30,25,0.18)] transition-all duration-500 ease-pop hover:-translate-y-1 hover:border-sage/35 hover:shadow-[0_4px_10px_-4px_rgba(15,30,25,0.08),0_28px_56px_-24px_rgba(15,30,25,0.30)]"
      {...warm}
    >
      <Link to={pdpHref} className="relative block overflow-hidden bg-white">
        <div className="absolute right-3 top-3 z-10">{WishlistBtn}</div>
        <div className="relative aspect-square w-full overflow-hidden bg-white p-3">
          <ProductImage
            src={product.images[0]}
            alt={product.name}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            width={1000}
            height={1000}
            sizes="(min-width: 1280px) 22vw, (min-width: 1024px) 28vw, (min-width: 640px) 45vw, 92vw"
            className="absolute inset-0"
            imgClassName="absolute inset-0 h-full w-full object-contain p-3 transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        {product.categoryLabel && (
          <p className="min-h-[14px] text-[10.5px] font-bold uppercase tracking-[0.14em] text-foreground/45">
            {product.categoryLabel}
          </p>
        )}
        <Link to={pdpHref}>
          <h3 className="line-clamp-2 min-h-[2.6em] text-[15px] font-medium leading-snug tracking-[-0.012em] text-foreground transition-colors hover:text-sage">
            {product.name}
          </h3>
        </Link>
        <p className="text-[11px] font-medium text-muted-foreground">{fulfillmentBadge(product)}</p>
        <Stars rating={product.rating} size={13} />
        <p className="text-[15px] font-bold text-foreground tabular-nums">
          ${effectivePrice.toFixed(2)}
        </p>
        <StockBadge quantity={stockQty} manageStock={product.manageStock ?? stockQty != null} inStock={!isSoldOut} />
        <div className="mt-auto flex flex-col gap-2 pt-1">
          {!isSoldOut && !callToOrder && !requiresChoice && (
            <div className="self-start">{QtyStepper}</div>
          )}
          {PrimaryAction}
        </div>
      </div>
    </div>
  );
};

export default ShopProductCard;