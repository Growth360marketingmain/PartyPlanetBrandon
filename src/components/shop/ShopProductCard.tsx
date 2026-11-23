import { fulfillmentBadge } from "@/lib/fulfillment-badge";
import { Link } from "react-router-dom";
import { Heart, Phone, ShoppingBag } from "lucide-react";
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

/**
 * Clean catalog tile: contained photo on a soft panel, small brand/category
 * line with a save heart, name, price and a quiet quick-add icon. Items that
 * need a choice (sizes, inflation, bouquet design) open the product page.
 */
export const ShopProductCard = ({ product, variant = "grid", priority }: Props) => {
  const { addItem } = useCart();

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
  };

  const iconBtn =
    "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border-subtle bg-background text-foreground transition-colors hover:border-foreground hover:bg-foreground hover:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  const QuickAction = isSoldOut || requiresChoice ? null : callToOrder ? (
    <a href={CALL_TO_ORDER_PHONE_TEL} onClick={(e) => e.stopPropagation()} aria-label={`Call to order ${product.name}`} className={iconBtn}>
      <Phone className="h-4 w-4" strokeWidth={1.75} />
    </a>
  ) : (
    <button type="button" onClick={handleAdd} aria-label={`Add ${product.name} to cart`} className={iconBtn}>
      <ShoppingBag className="h-4 w-4" strokeWidth={1.75} />
    </button>
  );

  const Heart_ = (
    <button
      type="button"
      aria-label={wished ? "Remove from saved items" : "Save for later"}
      aria-pressed={wished}
      onClick={(e) => {
        stop(e);
        toggleWished();
      }}
      className={cn(
        "-m-1.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-badge-red",
        wished && "text-badge-red",
      )}
    >
      <Heart className={cn("h-4 w-4", wished && "fill-current")} strokeWidth={1.75} />
    </button>
  );

  const Price = (
    <p className="flex items-baseline gap-1.5 tabular-nums">
      <span className={cn("text-[15px] font-semibold", onSale ? "text-badge-red" : "text-foreground")}>
        {money(effectivePrice)}
      </span>
      {onSale && <span className="text-[12.5px] text-muted-foreground line-through">{money(product.price)}</span>}
    </p>
  );

  const Status = isSoldOut ? (
    <span className="text-[12px] text-muted-foreground">Sold out</span>
  ) : lowStock ? (
    <span className="text-[12px] font-medium text-badge-red">
      {stockQty === 1 ? "Only 1 left" : `${stockQty} left`}
    </span>
  ) : requiresChoice ? (
    <span className="text-[12px] text-muted-foreground">
      {needsCustomization ? "Customize" : isMylar ? "Choose inflation" : hasMultipleSizes ? `${product.sizes!.length} sizes` : "Options"}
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
        "absolute inset-0 h-full w-full object-contain p-[9%] mix-blend-multiply transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none",
        isSoldOut && "opacity-60",
      )}
    />
  );

  // ---------- LIST ----------
  if (variant === "list") {
    return (
      <div className="group flex gap-4 border-b border-border-subtle pb-4 sm:gap-6" {...warm}>
        <Link to={pdpHref} className="relative block aspect-square w-28 shrink-0 overflow-hidden rounded-lg bg-secondary sm:w-40">
          {Photo}
        </Link>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5 py-1">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-[12px] text-muted-foreground">{eyebrow}</p>
            {Heart_}
          </div>
          <Link to={pdpHref}>
            <h3 className="line-clamp-2 text-[15px] font-medium leading-snug text-foreground sm:text-[16px]">{product.name}</h3>
          </Link>
          <p className="line-clamp-2 hidden text-[13px] text-muted-foreground md:block">{product.shortDescription || ""}</p>
          <p className="text-[12px] text-muted-foreground">{fulfillmentBadge(product)}</p>
          <div className="mt-auto flex items-center justify-between gap-3 pt-1">
            <div className="flex items-baseline gap-3">
              {Price}
              {Status}
            </div>
            {QuickAction}
          </div>
        </div>
      </div>
    );
  }

  // ---------- GRID ----------
  return (
    <div className="group flex h-full flex-col" {...warm}>
      <Link
        to={pdpHref}
        className="relative block aspect-[4/5] w-full overflow-hidden rounded-lg bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {Photo}
        {onSale && !isSoldOut && (
          <span className="absolute left-2.5 top-2.5 rounded-[4px] bg-badge-red px-1.5 py-0.5 text-[10.5px] font-semibold text-background">
            Sale
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col pt-3">
        <div className="flex min-h-[20px] items-center justify-between gap-2">
          <p className="truncate text-[12px] text-muted-foreground">{eyebrow}</p>
          {Heart_}
        </div>
        <Link to={pdpHref} className="mt-0.5">
          <h3 className="line-clamp-2 text-[14.5px] font-medium leading-snug text-foreground sm:text-[15px]">
            {product.name}
          </h3>
        </Link>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div className="min-w-0">
            {Price}
            <div className="min-h-[18px]">{Status}</div>
          </div>
          {QuickAction}
        </div>
      </div>
    </div>
  );
};

export default ShopProductCard;
