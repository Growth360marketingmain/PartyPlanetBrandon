import { Link } from "react-router-dom";
import { ShoppingBag, Minus, Plus, Heart, Eye } from "lucide-react";
import { useState } from "react";
import type { Product } from "@/lib/woo";
import { useCart } from "@/lib/woo";
import { cn } from "@/lib/utils";
import { Stars } from "./Stars";
import { SaleBadge } from "./SaleBadge";

interface ProductCardProps {
  product: Product;
  showCategory?: boolean;
  priority?: boolean;
  className?: string;
}

export const ProductCard = ({
  product,
  showCategory = true,
  priority = false,
  className,
}: ProductCardProps) => {
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);
  const [wished, setWished] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const [hovered, setHovered] = useState(false);
  const effectivePrice = product.salePrice ?? product.price;
  const images = product.images ?? [];
  const hasMultiple = images.length > 1;
  const displayImage =
    hovered && hasMultiple ? images[1] : images[activeImage] ?? images[0];

  const stop = (e: React.MouseEvent | React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleAdd = (e: React.MouseEvent) => {
    stop(e);
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.images[0],
      price: effectivePrice,
      quantity: qty,
    });
  };

  return (
    <Link
      to={`/product/${product.slug}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-[14px] bg-card ring-1 ring-header-border/80 shadow-soft transition-all duration-500 ease-out hover:-translate-y-1 hover:ring-sage/40 hover:shadow-card-hover",
        className,
      )}
    >
      <div className="relative aspect-square w-full overflow-hidden bg-gradient-to-br from-white to-[hsl(45,38%,99%)] border-b border-header-border/60">
        {product.salePrice && <SaleBadge price={product.price} salePrice={product.salePrice} />}
        {product.isNew && !product.salePrice && (
          <span className="absolute left-3 top-3 z-10 rounded-full bg-foreground px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-background shadow-md">
            New
          </span>
        )}
        {/* Wishlist heart */}
        <button
          type="button"
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          onClick={(e) => {
            stop(e);
            setWished((w) => !w);
          }}
          className={`absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-card/90 text-foreground/55 ring-1 ring-header-border/80 backdrop-blur-sm transition-all duration-300 hover:text-badge-red hover:scale-110 ${
            wished ? "text-badge-red" : ""
          }`}
        >
          <Heart className={`h-4 w-4 ${wished ? "fill-current" : ""}`} />
        </button>
        <img
          src={displayImage}
          alt={product.name}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          className="h-full w-full object-contain p-6 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
        />
        {/* Quick view overlay */}
        <div className="pointer-events-none absolute inset-0 flex items-end justify-center bg-gradient-to-t from-foreground/25 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-background/95 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-foreground shadow-card backdrop-blur-sm">
            <Eye className="h-3 w-3" />
            Quick view
          </span>
        </div>
      </div>

      {/* Thumbnail strip */}
      {hasMultiple && (
        <div className="flex gap-1.5 px-4 pt-2" onClick={stop}>
          {images.slice(0, 4).map((img, i) => (
            <button
              key={`${img}-${i}`}
              type="button"
              onClick={(e) => {
                stop(e);
                setActiveImage(i);
              }}
              aria-label={`View image ${i + 1}`}
              className={cn(
                "h-7 w-7 shrink-0 overflow-hidden rounded-md border-2 bg-white transition-colors",
                activeImage === i
                  ? "border-sage"
                  : "border-transparent hover:border-header-border",
              )}
            >
              <img src={img} alt="" className="h-full w-full object-contain" />
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-1 flex-col gap-2 px-4 pb-4 pt-3.5">
        {showCategory && (
          <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-foreground/45">
            {product.categoryLabel}
          </p>
        )}
        <h3 className="line-clamp-2 min-h-[42px] font-display text-[16px] sm:text-[17px] font-medium leading-snug text-foreground">
          {product.name}
        </h3>
        <Stars rating={product.rating} size={13} />
        <div className="flex items-baseline gap-2 pt-0.5">
          {product.salePrice ? (
            <>
              <span className="text-[16px] font-bold text-sage tabular-nums">
                ${product.salePrice.toFixed(2)}
              </span>
              <span className="text-[12.5px] text-foreground/45 line-through tabular-nums">
                ${product.price.toFixed(2)}
              </span>
            </>
          ) : (
            <span className="text-[16px] font-bold text-sage tabular-nums">
              ${product.price.toFixed(2)}
            </span>
          )}
        </div>

        {/* Inline qty + add to cart — hover-reveal for a cleaner default state */}
        <div
          className="mt-2 grid grid-cols-[auto_1fr] items-stretch gap-2 translate-y-1 opacity-0 transition-all duration-300 ease-out group-hover:translate-y-0 group-hover:opacity-100 focus-within:translate-y-0 focus-within:opacity-100"
          onClick={stop}
        >
          <div className="inline-flex h-10 items-center rounded-full border border-header-border/80 bg-card">
            <button
              type="button"
              onClick={(e) => {
                stop(e);
                setQty((q) => Math.max(1, q - 1));
              }}
              className="flex h-10 w-9 items-center justify-center rounded-l-full text-foreground/65 transition-colors hover:bg-sage-soft hover:text-foreground"
              aria-label="Decrease quantity"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-7 select-none text-center text-[13px] font-semibold tabular-nums text-foreground">
              {qty}
            </span>
            <button
              type="button"
              onClick={(e) => {
                stop(e);
                setQty((q) => Math.min(99, q + 1));
              }}
              className="flex h-10 w-9 items-center justify-center rounded-r-full text-foreground/65 transition-colors hover:bg-sage-soft hover:text-foreground"
              aria-label="Increase quantity"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
          <button
            type="button"
            onClick={handleAdd}
            className="group/add relative flex h-10 items-center justify-center gap-1.5 overflow-hidden rounded-full bg-foreground px-2 text-[11.5px] font-bold uppercase tracking-[0.1em] text-background transition-all duration-300 hover:bg-sage hover:shadow-soft"
          >
            <ShoppingBag className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover/add:-translate-y-0.5" />
            <span className="whitespace-nowrap">Add to cart</span>
          </button>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;