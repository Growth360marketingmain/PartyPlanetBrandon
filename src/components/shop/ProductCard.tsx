import { Link } from "react-router-dom";
import { ShoppingBag, Minus, Plus } from "lucide-react";
import { useState } from "react";
import type { Product } from "@/lib/woo";
import { useCart } from "@/lib/woo";
import { Stars } from "./Stars";
import { SaleBadge } from "./SaleBadge";

export const ProductCard = ({ product }: { product: Product }) => {
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);
  const effectivePrice = product.salePrice ?? product.price;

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
      className="group relative flex flex-col overflow-hidden rounded-[10px] bg-card ring-1 ring-header-border transition-all duration-300 ease-out hover:-translate-y-0.5 hover:ring-sage/40 hover:shadow-[0_6px_14px_-6px_rgba(0,0,0,0.10),0_18px_32px_-18px_rgba(0,0,0,0.16)]"
    >
      <div className="relative aspect-square w-full overflow-hidden bg-white border-b border-header-border/70">
        {product.salePrice && <SaleBadge price={product.price} salePrice={product.salePrice} />}
        {product.isNew && !product.salePrice && (
          <span className="absolute left-3 top-3 z-10 rounded-full bg-foreground px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-background shadow-md">
            New
          </span>
        )}
        <img
          src={product.images[0]}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-contain p-5 transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </div>

      <div className="flex flex-1 flex-col gap-2 px-4 pb-4 pt-3">
        <h3 className="line-clamp-2 text-[14px] sm:text-[15px] font-medium text-foreground/85">
          {product.name}
        </h3>
        <Stars rating={product.rating} size={13} />
        <div className="flex items-baseline gap-2">
          {product.salePrice ? (
            <>
              <span className="text-[15px] font-bold text-sage">
                ${product.salePrice.toFixed(2)}
              </span>
              <span className="text-[12px] text-foreground/45 line-through">
                ${product.price.toFixed(2)}
              </span>
            </>
          ) : (
            <span className="text-[15px] font-bold text-sage">
              ${product.price.toFixed(2)}
            </span>
          )}
        </div>

        {/* Inline qty + add to cart, always visible (matches reference) */}
        <div
          className="mt-1 grid grid-cols-[auto_1fr] items-stretch gap-2"
          onClick={stop}
        >
          <div className="inline-flex h-9 items-center rounded-md border border-header-border bg-card">
            <button
              type="button"
              onClick={(e) => {
                stop(e);
                setQty((q) => Math.max(1, q - 1));
              }}
              className="flex h-9 w-8 items-center justify-center rounded-l-md text-foreground/70 hover:bg-sage-soft"
              aria-label="Decrease quantity"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-7 select-none text-center text-[13px] font-semibold tabular-nums">
              {qty}
            </span>
            <button
              type="button"
              onClick={(e) => {
                stop(e);
                setQty((q) => Math.min(99, q + 1));
              }}
              className="flex h-9 w-8 items-center justify-center rounded-r-md text-foreground/70 hover:bg-sage-soft"
              aria-label="Increase quantity"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
          <button
            type="button"
            onClick={handleAdd}
            className="flex h-9 items-center justify-center gap-1.5 rounded-md bg-sage text-[12.5px] font-semibold uppercase tracking-wide text-sage-foreground transition-colors hover:bg-sage/90"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Add To Cart
          </button>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;