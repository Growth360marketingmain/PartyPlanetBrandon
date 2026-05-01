import { Link } from "react-router-dom";
import type { Product } from "@/lib/woo";
import Stars from "@/components/shop/Stars";

export const RecentProductsWidget = ({
  title = "Recent Products",
  products,
}: {
  title?: string;
  products: Product[];
}) => {
  if (!products.length) return null;
  return (
    <div>
      <h3 className="mb-3 text-[13px] font-semibold uppercase tracking-[0.14em] text-foreground/70">
        {title}
      </h3>
      <ul className="space-y-3">
        {products.map((p) => (
          <li key={p.id}>
            <Link
              to={`/product/${p.slug}`}
              className="group flex items-start gap-3 rounded-[10px] p-1.5 transition-colors hover:bg-sage-soft/40"
            >
              <span className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-[8px] bg-white ring-1 ring-header-border">
                <img src={p.images[0]} alt={p.name} className="h-full w-full object-contain p-1" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-medium text-foreground group-hover:text-sage">
                  {p.name}
                </span>
                <span className="mt-0.5 block">
                  <Stars rating={p.rating} size={12} />
                </span>
                <span className="mt-1 inline-flex items-baseline gap-1.5">
                  {p.salePrice ? (
                    <>
                      <span className="text-[13px] font-bold text-badge-red">
                        ${p.salePrice.toFixed(2)}
                      </span>
                      <span className="text-[11px] text-foreground/45 line-through">
                        ${p.price.toFixed(2)}
                      </span>
                    </>
                  ) : (
                    <span className="text-[13px] font-bold text-sage">${p.price.toFixed(2)}</span>
                  )}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default RecentProductsWidget;