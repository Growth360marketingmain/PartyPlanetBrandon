import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Heart, Phone, ShoppingBag, SlidersHorizontal, Sparkles } from "lucide-react";
import { fulfillmentBadge } from "@/lib/fulfillment-badge";
import type { Product } from "@/lib/woo";
import { useCart, isMylarBalloon } from "@/lib/woo";
import { useProductHoverPrefetch } from "@/hooks/useProductHoverPrefetch";
import { ProductImage } from "@/components/shop/ProductImage";
import { isCustomizableBouquet } from "@/lib/bouquet-customizer";
import { useFavorite } from "@/lib/product-memory";
import { isCallToOrder, CALL_TO_ORDER_PHONE_TEL } from "@/config/callToOrderProducts";
import { cn } from "@/lib/utils";

type Props = {
  product: Product;
  variant?: "grid" | "list";
  priority?: boolean;
};

const money = (n: number) => `$${n.toFixed(2)}`;
const EASE = "ease-[cubic-bezier(0.22,0.61,0.36,1)]";

/**
 * The one product tile used everywhere products are listed (shop, search,
 * homepage rows, "You may also like"). Contained photo on a soft panel, quiet
 * text, and one clear labeled button (Add to cart / Customize / Choose options). Items that need a choice (sizes,
 * inflation, bouquet design) open the product page instead.
 */
export const ShopProductCard = ({ product, variant = "grid", priority }: Props) => {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const addedTimer = useRef<number>();
  useEffect(() => () => window.clearTimeout(addedTimer.current), []);

  const effectivePrice = product.salePrice ?? product.price;
  const onSale = product.salePrice != null && product.salePrice < product.price;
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

  const callToOrder = isCallToOrder(product.slug);
  const needsCustomization = isCustomizableBouquet(product as any);
  const hasMultipleSizes = (product.sizes?.length ?? 0) > 1;
  const isMylar = isMylarBalloon(product as any);
  const requiresChoice = !!product.isVirtualGroup || needsCustomization || hasMultipleSizes || isMylar;

  // Woo's stock status wins — a 0/blank counter on an "instock" product
  // (unmanaged stock, backorders, aggregated variations) is still buyable.
  const isSoldOut = !product.inStock;
  const stockQty = product.stockQuantity ?? null;
  const tracked = (product.manageStock ?? stockQty != null) && stockQty != null;
  const lowStock = !isSoldOut && tracked && stockQty! > 0 && stockQty! <= 5;

  const eyebrow = product.brand || product.categoryLabel || "";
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
      quantity: 1,
      category: product.category,
      categorySlugs: product.categorySlugs,
    });
    setAdded(true);
    window.clearTimeout(addedTimer.current);
    addedTimer.current = window.setTimeout(() => setAdded(false), 1600);
  };

  // One clear, labeled action on every tile so every shopper knows what to do.
  const actionBtn =
    "pp-card-action mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-foreground/80 bg-background text-[15px] font-medium text-foreground transition-colors duration-200 hover:bg-foreground hover:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:border-border disabled:text-muted-foreground disabled:opacity-70 disabled:hover:bg-background";
  const actionLabel = needsCustomization ? "Customize" : hasMultipleSizes ? "Choose size" : isMylar ? "Choose inflation" : "Choose options";

  const Action = isSoldOut ? (
    <button type="button" disabled className={actionBtn}>
      Sold out
    </button>
  ) : requiresChoice ? (
    <Link to={pdpHref} className={actionBtn} aria-label={`${actionLabel}: ${product.name}`}>
      {needsCustomization ? <Sparkles className="h-4 w-4" strokeWidth={1.75} /> : <SlidersHorizontal className="h-4 w-4" strokeWidth={1.75} />}
      {actionLabel}
    </Link>
  ) : callToOrder ? (
    <a href={CALL_TO_ORDER_PHONE_TEL} onClick={(e) => e.stopPropagation()} className={actionBtn} aria-label={`Call to order ${product.name}`}>
      <Phone className="h-4 w-4" strokeWidth={1.75} />
      Call to order
    </a>
  ) : (
    <button type="button" onClick={handleAdd} className={actionBtn} aria-label={`Add ${product.name} to cart`}>
      {added ? <Check className="h-4 w-4" strokeWidth={2.25} /> : <ShoppingBag className="h-4 w-4" strokeWidth={1.75} />}
      {added ? "Added" : "Add to cart"}
      <span className="sr-only" aria-live="polite">{added ? "Added to cart" : ""}</span>
    </button>
  );

  const SaveButton = (
    <button
      type="button"
      aria-label={wished ? "Remove from saved items" : "Save for later"}
      aria-pressed={wished}
      onClick={(e) => {
        stop(e);
        toggleWished();
      }}
      className={cn(
        "absolute right-2.5 top-2.5 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full bg-background/90 text-foreground/70 shadow-sm backdrop-blur-sm transition-all duration-300 hover:text-badge-red focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-90",
        EASE,
        wished
          ? "text-badge-red opacity-100"
          : "opacity-100 md:opacity-0 md:group-hover:opacity-100 [@media(hover:none)]:opacity-100",
      )}
    >
      <Heart className={cn("h-4 w-4", wished && "fill-current")} strokeWidth={1.75} />
    </button>
  );

  const Price = (
    <p className="flex items-baseline gap-1.5 tabular-nums">
      <span className={cn("text-[14px] font-medium tracking-[-0.01em]", onSale ? "text-badge-red" : "text-foreground")}>
        {money(effectivePrice)}
      </span>
      {onSale && <span className="text-[12.5px] text-muted-foreground line-through">{money(product.price)}</span>}
    </p>
  );

  // Quiet availability line, always under the button, like the reference cards.
  const statusLine = (text: string) => (
    <span className="inline-flex items-center gap-1.5 text-[11.5px] leading-none text-muted-foreground">
      <span className="h-1.5 w-1.5 shrink-0 rounded-full border border-muted-foreground/50" aria-hidden />
      {text}
    </span>
  );

  const Status = isSoldOut ? null : lowStock ? (
    statusLine(stockQty === 1 ? "Only 1 left" : `Only ${stockQty} left`)
  ) : hasMultipleSizes ? (
    statusLine(`${product.sizes!.length} sizes`)
  ) : isMylar ? (
    statusLine("Flat or inflated")
  ) : null;

  const Badge = isSoldOut ? (
    <span className="absolute left-2.5 top-2.5 rounded-full bg-background/90 px-2 py-0.5 text-[11px] font-medium text-muted-foreground backdrop-blur-sm">
      Sold out
    </span>
  ) : onSale ? (
    <span className="absolute left-2.5 top-2.5 rounded-full bg-badge-red px-2 py-0.5 text-[11px] font-semibold text-background">
      Sale
    </span>
  ) : null;

  const Photo = (
    <ProductImage
      src={product.images[0]}
      alt={product.name}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      width={1000}
      height={1000}
      sizes="(min-width: 1280px) 20vw, (min-width: 1024px) 26vw, (min-width: 640px) 32vw, 48vw"
      className="absolute inset-0"
      imgClassName={cn(
        "absolute inset-0 h-full w-full object-contain p-[10%] mix-blend-multiply pp-card-zoom group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100",
        EASE,
        isSoldOut && "opacity-50",
      )}
    />
  );

  const panel = "relative block overflow-hidden rounded-xl bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

  // ---------- LIST ----------
  if (variant === "list") {
    return (
      <div className="group flex gap-4 border-b border-border-subtle pb-5 sm:gap-6" {...warm}>
        <div className="relative w-28 shrink-0 sm:w-40">
          <Link to={pdpHref} className={cn(panel, "aspect-square w-full")} aria-label={product.name}>
            {Photo}
            {Badge}
          </Link>
          {SaveButton}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1 py-1">
          {eyebrow && <p className="truncate text-[12px] text-muted-foreground">{eyebrow}</p>}
          <Link to={pdpHref}>
            <h3 className="line-clamp-2 text-[15px] font-medium leading-snug text-foreground decoration-foreground/30 underline-offset-4 hover:underline sm:text-[16px]">
              {product.name}
            </h3>
          </Link>
          <p className="line-clamp-2 hidden text-[13px] text-muted-foreground md:block">{product.shortDescription || ""}</p>
          <p className="text-[12px] text-muted-foreground">{fulfillmentBadge(product)}</p>
          <div className="mt-auto flex flex-wrap items-end justify-between gap-x-4 gap-y-2 pt-1">
            <div className="flex items-baseline gap-3">
              {Price}
              {Status}
            </div>
            <div className="w-full sm:w-48 [&>*]:mt-0">{Action}</div>
          </div>
        </div>
      </div>
    );
  }

  // ---------- GRID ----------
  return (
    <div className="pp-card group relative flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors duration-300 hover:border-foreground/20" {...warm}>
      <Link to={pdpHref} className={cn(panel, "aspect-square w-full rounded-none bg-card")} aria-label={product.name} tabIndex={-1}>
        {Photo}
        {Badge}
      </Link>
      {SaveButton}
      <div className="flex flex-1 flex-col px-4 pb-5 pt-2 sm:px-5">
        {Price}
        <Link to={pdpHref} className="mt-1.5 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <h3 className="line-clamp-2 text-[17px] font-semibold leading-snug tracking-[-0.01em] text-foreground decoration-foreground/30 underline-offset-4 group-hover:underline sm:text-[18px]">
            {product.name}
          </h3>
        </Link>
        {eyebrow && <p className="mt-1 truncate text-[13px] text-muted-foreground">{eyebrow}</p>}
        <div className="mt-auto pt-3">
          {Action}
          <div className="min-h-[15px] pt-2">{Status}</div>
        </div>
      </div>
    </div>
  );
};

/** Matching placeholder so rows don't jump while products load. */
export const ShopProductCardSkeleton = () => (
  <div className="flex flex-col" aria-hidden>
    <div className="aspect-square w-full animate-pulse rounded-xl bg-secondary" />
    <div className="mt-3.5 h-3 w-1/3 animate-pulse rounded bg-secondary" />
    <div className="mt-2 h-5 w-4/5 animate-pulse rounded bg-secondary" />
    <div className="mt-3 h-4 w-1/4 animate-pulse rounded bg-secondary" />
    <div className="mt-3 h-11 w-full animate-pulse rounded-full bg-secondary" />
  </div>
);

export default ShopProductCard;
