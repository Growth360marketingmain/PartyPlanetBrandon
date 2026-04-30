import { Minus, Plus, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import type { CartItem } from "@/lib/woo";
import { useCart } from "@/lib/woo";

export const CartLineItem = ({ item }: { item: CartItem }) => {
  const { updateQuantity, removeItem } = useCart();
  return (
    <li className="flex gap-3 border-b border-header-border pb-4">
      <Link
        to={`/product/${item.slug}`}
        className="h-20 w-20 shrink-0 overflow-hidden rounded-md bg-white ring-1 ring-black/[0.06]"
      >
        <img src={item.image} alt={item.name} className="h-full w-full object-contain p-2" />
      </Link>
      <div className="flex flex-1 flex-col gap-1.5">
        <div className="flex items-start justify-between gap-2">
          <Link
            to={`/product/${item.slug}`}
            className="line-clamp-2 text-[14px] font-semibold text-foreground hover:underline"
          >
            {item.name}
          </Link>
          <button
            type="button"
            onClick={() => removeItem(item.productId, item.variantSummary)}
            className="shrink-0 rounded-md p-1.5 text-foreground/50 hover:bg-sage-soft hover:text-foreground"
            aria-label={`Remove ${item.name}`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
        {item.variantSummary && (
          <p className="text-[12px] text-foreground/60">{item.variantSummary}</p>
        )}
        <div className="mt-auto flex items-center justify-between">
          <div className="inline-flex h-8 items-center rounded-full border border-header-border bg-white">
            <button
              type="button"
              onClick={() => updateQuantity(item.productId, item.variantSummary, item.quantity - 1)}
              className="flex h-8 w-8 items-center justify-center rounded-l-full hover:bg-sage-soft"
              aria-label="Decrease"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-7 select-none text-center text-[13px] font-semibold tabular-nums">
              {item.quantity}
            </span>
            <button
              type="button"
              onClick={() => updateQuantity(item.productId, item.variantSummary, item.quantity + 1)}
              className="flex h-8 w-8 items-center justify-center rounded-r-full hover:bg-sage-soft"
              aria-label="Increase"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
          <span className="text-[14px] font-semibold text-foreground tabular-nums">
            ${(item.price * item.quantity).toFixed(2)}
          </span>
        </div>
      </div>
    </li>
  );
};

export default CartLineItem;