import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import type { MockProduct } from "@/lib/mockProducts";
import ProductCardPremium from "@/components/product/ProductCardPremium";

type Props = {
  title: string;
  eyebrow?: string;
  products: MockProduct[];
  viewAllHref?: string;
};

const ShopTheLook = ({ title, eyebrow = "Curated", products, viewAllHref }: Props) => {
  if (!products || products.length === 0) return null;
  return (
    <section className="mt-16">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-sage font-semibold mb-1.5">{eyebrow}</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">{title}</h2>
        </div>
        {viewAllHref && (
          <Link
            to={viewAllHref}
            className="hidden sm:inline-flex items-center gap-1 text-sm font-medium text-foreground/70 hover:text-foreground transition-colors"
          >
            View all
            <ChevronRight className="h-4 w-4" />
          </Link>
        )}
      </div>
      <ul className="rail-scroll flex gap-4 overflow-x-auto pb-2 -mx-4 px-4 snap-x snap-mandatory lg:grid lg:grid-cols-4 lg:gap-5 lg:overflow-visible lg:mx-0 lg:px-0">
        {products.slice(0, 8).map((p) => (
          <li key={p.id} className="snap-start shrink-0 w-[58%] sm:w-[40%] md:w-[30%] lg:w-auto">
            <ProductCardPremium product={p} />
          </li>
        ))}
      </ul>
    </section>
  );
};

export default ShopTheLook;