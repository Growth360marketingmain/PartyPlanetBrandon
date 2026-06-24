import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import type { Product } from "@/lib/woo";
import { useCart } from "@/lib/woo";

interface CartUpsellProps {
  products: Product[];
  title?: string;
}

export const CartUpsell = ({ products, title = "Frequently added with your order" }: CartUpsellProps) => {
  const { addItem } = useCart();
  if (!products.length) return null;
  return (
    <div className="rounded-[12px] bg-white p-3 ring-1 ring-black/[0.06]">
      <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-foreground/60">
        {title}
      </p>
      <div className="-mx-1 flex snap-x snap-mandatory gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:thin]">
        {products.map((product) => {
          const price = product.salePrice ?? product.price;
          return (
            <div
              key={product.id}
              className="flex w-[148px] shrink-0 snap-start flex-col rounded-[10px] bg-sage-soft/30 p-2 ring-1 ring-header-border/60"
            >
              <Link
                to={`/product/${product.slug}`}
                className="block aspect-square overflow-hidden rounded-md bg-white"
              >
                <img
                  src={product.images[0]}
                  alt={product.name}
                  loading="lazy"
                  decoding="async"
                  width={144}
                  height={144}
                  className="h-full w-full object-contain p-2"
                />
              </Link>
              <Link
                to={`/product/${product.slug}`}
                className="mt-1.5 line-clamp-2 min-h-[32px] text-[12px] font-semibold leading-tight text-foreground hover:underline"
              >
                {product.name}
              </Link>
              <div className="mt-1 flex items-center justify-between gap-1">
                <span className="text-[13px] font-bold text-sage tabular-nums">
                  ${price.toFixed(2)}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    addItem({
                      productId: product.id,
                      slug: product.slug,
                      name: product.name,
                      image: product.images[0],
                      price,
                      category: product.category,
                      categorySlugs: product.categorySlugs,
                    })
                  }
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-foreground text-background transition-colors hover:bg-foreground/90"
                  aria-label={`Add ${product.name} to cart`}
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CartUpsell;