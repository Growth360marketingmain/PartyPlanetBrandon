import { Link } from "react-router-dom";
import type { Product } from "@/lib/woo";
import Stars from "@/components/shop/Stars";

export const RecentProductsWidget = ({
  title = "You might also like",
  products,
}: {
  title?: string;
  products: Product[];
}) => {
  if (!products.length) return null;
  return (
    <div>
      <h3 className="mb-4 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-foreground/55">
        {title}
      </h3>
      <ul className="space-y-4">
        {products.slice(0, 3).map((p) => (
          <li key={p.id}>
            <Link
              to={`/product/${p.slug}`}
              className="group flex items-start gap-3.5"
            >
              <span className="block h-16 w-16 shrink-0 overflow-hidden rounded-[4px] bg-bg-warm">
                <img
                  src={p.images[0]}
                  alt={p.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.06]"
                />
              </span>
              <span className="min-w-0 flex-1 pt-0.5">
                <span className="block font-display text-[14px] font-medium leading-snug text-foreground transition-colors group-hover:text-sage">
                  {p.name}
                </span>
                <span className="mt-1.5 inline-flex items-baseline gap-1.5 text-[12.5px]">
                  {p.salePrice ? (
                    <>
                      <span className="font-medium text-foreground">
                        ${p.salePrice.toFixed(2)}
                      </span>
                      <span className="text-foreground/40 line-through">
                        ${p.price.toFixed(2)}
                      </span>
                    </>
                  ) : (
                    <span className="font-medium text-foreground">${p.price.toFixed(2)}</span>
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