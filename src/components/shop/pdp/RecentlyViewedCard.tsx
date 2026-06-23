import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import type { Product } from "@/lib/woo";

export const RecentlyViewedCard = ({ product }: { product: Product }) => {
  const discount =
    product.salePrice && product.price > 0
      ? Math.round(((product.price - product.salePrice) / product.price) * 100)
      : 0;

  return (
    <article className="group flex h-full flex-col">
      <Link
        to={`/product/${product.slug}`}
        className="lift-hover relative block overflow-hidden rounded-[14px] bg-bg-warm"
      >
        <div className="aspect-[4/5] w-full overflow-hidden bg-white p-4">
          <img
            src={product.images[0]}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        </div>
        {discount > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.1em] text-sage shadow-[0_2px_6px_-2px_hsl(220_15%_20%/0.18)] backdrop-blur">
            −{discount}%
          </span>
        )}
        <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-foreground px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-background opacity-0 shadow-[0_6px_18px_-8px_hsl(220_15%_20%/0.5)] transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 translate-y-1.5">
          <Plus className="h-3 w-3" strokeWidth={2.5} /> Quick view
        </span>
      </Link>
      <div className="mt-4 flex flex-col">
        {product.categoryLabel && (
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-foreground/45">
            {product.categoryLabel}
          </p>
        )}
        <h3 className="mt-1 font-display text-[15.5px] font-medium leading-snug tracking-[-0.005em] text-foreground">
          <Link to={`/product/${product.slug}`} className="transition-colors group-hover:text-sage">
            {product.name}
          </Link>
        </h3>
        <div className="mt-1.5 flex items-baseline gap-2 text-[13px]">
          {product.salePrice ? (
            <>
              <span className="font-semibold text-foreground">
                ${product.salePrice.toFixed(2)}
              </span>
              <span className="text-foreground/40 line-through">
                ${product.price.toFixed(2)}
              </span>
            </>
          ) : (
            <span className="font-semibold text-foreground">${product.price.toFixed(2)}</span>
          )}
        </div>
      </div>
    </article>
  );
};

export default RecentlyViewedCard;