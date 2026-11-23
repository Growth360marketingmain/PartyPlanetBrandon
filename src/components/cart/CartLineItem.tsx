import { cartLineKey } from "@/lib/woo/cart-store";
import { Minus, Plus, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import type { CartItem } from "@/lib/woo";
import { useCart } from "@/lib/woo";
import StockBadge from "@/components/shop/StockBadge";
import { ProductImage } from "@/components/shop/ProductImage";

interface Props {
  item: CartItem;
  /** Live stock count for this line, refreshed via Realtime by the parent. */
  liveStock?: number | null;
}

export const CartLineItem = ({ item, liveStock }: Props) => {
  const { updateQuantity, removeItem } = useCart();
  // Prefer realtime value; fall back to the cap captured when the item was added.
  const effectiveStock = liveStock ?? item.maxStock ?? null;
  const atCap =
    typeof effectiveStock === "number" && item.quantity >= effectiveStock;
  const soldOut = typeof effectiveStock === "number" && effectiveStock <= 0;
  return (
    <li className="flex gap-4 border-b border-border-subtle pb-5 last:border-b-0">
      <Link
        to={`/product/${item.slug}`}
        className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-secondary"
      >
        <ProductImage
          src={item.image}
          alt={item.name}
          loading="lazy"
          width={160}
          height={160}
          sizes="80px"
          className="absolute inset-0"
          imgClassName="h-full w-full object-contain p-2 mix-blend-multiply"
        />
      </Link>
      <div className="flex flex-1 flex-col gap-1.5">
        <div className="flex items-start justify-between gap-2">
          <Link
            to={`/product/${item.slug}`}
            className="line-clamp-2 text-[14.5px] font-medium leading-snug text-foreground decoration-foreground/30 underline-offset-4 hover:underline"
          >
            {item.name}
          </Link>
          <button
            type="button"
            onClick={() => removeItem(cartLineKey(item))}
            className="-mr-1 -mt-1 shrink-0 rounded-full p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-badge-red"
            aria-label={`Remove ${item.name}`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
        {item.variantSummary && (
          <p className="text-[13px] text-muted-foreground">{item.variantSummary}</p>
        )}
        <StockBadge
          quantity={effectiveStock ?? undefined}
          manageStock={effectiveStock != null}
          size="sm"
        />
        <div className="mt-auto flex items-center justify-between">
          <div className="inline-flex h-9 items-center rounded-full border border-border-subtle bg-background">
            <button
              type="button"
              onClick={() => updateQuantity(cartLineKey(item), item.quantity - 1)}
              className="flex h-9 w-9 items-center justify-center rounded-l-full hover:bg-secondary"
              aria-label="Decrease"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-7 select-none text-center text-[14px] font-medium tabular-nums">
              {item.quantity}
            </span>
            <button
              type="button"
              onClick={() => updateQuantity(cartLineKey(item), item.quantity + 1)}
              disabled={atCap || soldOut}
              aria-disabled={atCap || soldOut}
              title={
                soldOut
                  ? "Sold out"
                  : atCap
                    ? `Only ${effectiveStock} available`
                    : undefined
              }
              className="flex h-9 w-9 items-center justify-center rounded-r-full hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Increase"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
          <span className="text-[15px] font-semibold text-foreground tabular-nums">
            ${(item.price * item.quantity).toFixed(2)}
          </span>
        </div>
      </div>
    </li>
  );
};

export default CartLineItem;