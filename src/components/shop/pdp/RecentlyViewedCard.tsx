import { Link } from "react-router-dom";
import type { Product } from "@/lib/woo";
import Stars from "@/components/shop/Stars";
import { getStockNumbers } from "./derived";

export const RecentlyViewedCard = ({ product }: { product: Product }) => {
  const { available, sold, total } = getStockNumbers(product);
  const pct = Math.min(100, Math.round((sold / total) * 100));
  const lowStock = available < 10;
  const discountPct =
    product.salePrice && product.price > 0
      ? Math.round(((product.price - product.salePrice) / product.price) * 100)
      : 0;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[12px] border border-header-border bg-white transition-all hover:border-sage/40 hover:shadow-card-hover">
      <Link to={`/product/${product.slug}`} className="relative block">
        <div className="aspect-square w-full overflow-hidden bg-white">
          <img
            src={product.images[0]}
            alt={product.name}
            className="h-full w-full object-contain p-3 transition-transform duration-500 group-hover:scale-[1.04]"
          />
        </div>
        {discountPct > 0 && (
          <span className="absolute left-2 top-2 rounded-[4px] bg-badge-red px-2 py-0.5 text-[11px] font-bold text-white">
            -{discountPct}%
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col px-3 pb-3 pt-2 text-center">
        <p className="text-[10px] uppercase tracking-[0.12em] text-foreground/50">
          {product.categoryLabel}
        </p>
        <h3 className="mt-0.5 line-clamp-1 text-[14px] font-semibold text-foreground group-hover:text-sage">
          <Link to={`/product/${product.slug}`}>{product.name}</Link>
        </h3>
        <div className="mt-1 flex justify-center">
          <Stars rating={product.rating} size={12} />
        </div>
        <div className="mt-1 flex items-baseline justify-center gap-1.5">
          {product.salePrice ? (
            <>
              <span className="text-[13px] text-foreground/45 line-through">
                ${product.price.toFixed(2)}
              </span>
              <span className="text-[14px] font-bold text-badge-red">
                ${product.salePrice.toFixed(2)}
              </span>
            </>
          ) : (
            <span className="text-[14px] font-bold text-sage">${product.price.toFixed(2)}</span>
          )}
        </div>
        <div className="mt-3 space-y-1">
          <div className="flex justify-between text-[11px] text-foreground/65">
            <span>
              Available: <span className="font-semibold text-foreground/85">{available}</span>
            </span>
            <span>
              Sold: <span className="font-semibold text-foreground/85">{sold}</span>
            </span>
          </div>
          <div className="h-1 w-full overflow-hidden rounded-full bg-header-border">
            <div
              className={`h-full rounded-full ${lowStock ? "bg-[#e08a23]" : "bg-sage"}`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>
    </article>
  );
};

export default RecentlyViewedCard;