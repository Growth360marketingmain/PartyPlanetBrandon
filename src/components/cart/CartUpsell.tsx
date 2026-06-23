import { Plus } from "lucide-react";
import type { Product } from "@/lib/woo";
import { useCart } from "@/lib/woo";

export const CartUpsell = ({ product }: { product: Product }) => {
  const { addItem } = useCart();
  const price = product.salePrice ?? product.price;
  return (
    <div className="rounded-[12px] bg-white p-3 ring-1 ring-black/[0.06]">
      <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-foreground/60">
        You might also like
      </p>
      <div className="flex items-center gap-3">
        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-md bg-sage-soft/40">
          <img
            src={product.images[0]}
            alt={product.name}
            loading="lazy"
            decoding="async"
            width={128}
            height={128}
            className="h-full w-full object-contain p-1.5"
          />
        </div>
        <div className="flex-1">
          <p className="line-clamp-2 text-[13px] font-semibold text-foreground">{product.name}</p>
          <p className="text-[13px] font-semibold text-sage">${price.toFixed(2)}</p>
        </div>
        <button
          type="button"
          onClick={() =>
            addItem({
              productId: product.id,
              slug: product.slug,
              name: product.name,
              image: product.images[0],
              price,
            })
          }
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-foreground text-background hover:bg-foreground/90"
          aria-label={`Add ${product.name} to cart`}
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export default CartUpsell;