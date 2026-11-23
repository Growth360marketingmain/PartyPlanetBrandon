import { imageFallbackUrl } from "@/lib/image-proxy";
import { ChevronRight, Plus } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import type { Product } from "@/lib/woo";
import { useCart, isBouquetProduct, isMylarBalloon } from "@/lib/woo";

interface CartUpsellProps {
  products: Product[];
  title?: string;
}

export const CartUpsell = ({ products, title = "Frequently added with your order" }: CartUpsellProps) => {
  const { addItem } = useCart();
  const navigate = useNavigate();
  if (!products.length) return null;
  return (
    <div className="min-w-0 overflow-hidden rounded-xl border border-border-subtle bg-background p-3">
      <p className="mb-2.5 text-[13px] font-medium text-foreground">
        {title}
      </p>
      <div className="-mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-1 [scrollbar-width:thin]">
        {products.map((product) => {
          const price = product.salePrice ?? product.price;
          const isBouquet = isBouquetProduct(product);
          const isMylar = isMylarBalloon(product);
          const needsConfig = isBouquet || isMylar;
          return (
            <div
              key={product.id}
              className="group flex w-[132px] shrink-0 snap-start flex-col"
            >
              <Link
                to={`/product/${product.slug}`}
                className="block aspect-square overflow-hidden rounded-lg bg-secondary"
              >
                <img
                  src={product.images[0]}
 data-src={product.images[0]}
 onError={(e) => { const el = e.currentTarget; const fb = imageFallbackUrl(el.dataset.src || ""); if (fb && el.src !== fb) el.src = fb; }}

                  alt={product.name}
                  loading="lazy"
                  decoding="async"
                  width={144}
                  height={144}
                  className="h-full w-full object-contain p-[12%] mix-blend-multiply transition-transform duration-700 group-hover:scale-[1.04] motion-reduce:transition-none"
                />
              </Link>
              <Link
                to={`/product/${product.slug}`}
                className="mt-2 line-clamp-2 min-h-[34px] text-[12.5px] font-medium leading-snug text-foreground decoration-foreground/30 underline-offset-2 hover:underline"
              >
                {product.name}
              </Link>
              <div className="mt-1.5 flex flex-col items-start gap-1.5">
                <span className="text-[13.5px] font-semibold text-foreground tabular-nums">
                  ${price.toFixed(2)}
                </span>
                {needsConfig ? (
                  <button
                    type="button"
                    onClick={() => navigate(`/product/${product.slug}`)}
                    className="btn-base btn-secondary inline-flex h-8 shrink-0 items-center gap-0.5 rounded-full px-2.5 text-[12px] font-semibold"
                    aria-label={`Customize ${product.name}`}
                    title={
                      isBouquet
                        ? "Bouquets must be customized before adding"
                        : "Choose inflated or non-inflated before adding"
                    }
                  >
                    {isBouquet ? "Customize" : "Choose"}
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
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
                    className="btn-base btn-primary inline-flex h-8 shrink-0 items-center gap-1 rounded-full px-3 text-[12.5px] font-semibold"
                    aria-label={`Add ${product.name} to cart`}
                  >
                    <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                    Add
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CartUpsell;