import { Link } from "react-router-dom";
import type { Product } from "@/lib/woo";

export const RecentlyViewedCard = ({ product }: { product: Product }) => {
  return (
    <article className="group flex h-full flex-col">
      <Link to={`/product/${product.slug}`} className="block overflow-hidden rounded-[6px] bg-bg-warm">
        <div className="aspect-[4/5] w-full overflow-hidden">
          <img
            src={product.images[0]}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        </div>
      </Link>
      <div className="mt-4 flex flex-col">
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-foreground/45">
          {product.categoryLabel}
        </p>
        <h3 className="mt-1 font-display text-[15px] font-medium leading-snug tracking-[-0.005em] text-foreground">
          <Link to={`/product/${product.slug}`} className="transition-colors group-hover:text-sage">
            {product.name}
          </Link>
        </h3>
        <div className="mt-1.5 flex items-baseline gap-2 text-[13px]">
          {product.salePrice ? (
            <>
              <span className="font-medium text-foreground">
                ${product.salePrice.toFixed(2)}
              </span>
              <span className="text-foreground/40 line-through">
                ${product.price.toFixed(2)}
              </span>
            </>
          ) : (
            <span className="font-medium text-foreground">${product.price.toFixed(2)}</span>
          )}
        </div>
      </div>
    </article>
  );
};

export default RecentlyViewedCard;