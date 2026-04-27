import { useEffect, useState } from "react";
import { loadRecentlyViewed } from "@/lib/recentlyViewed";
import { getAllMockProducts, type MockProduct } from "@/lib/mockProducts";
import ProductCardPremium from "./ProductCardPremium";

type Props = {
  /** Slug to exclude (e.g., the current PDP). */
  excludeSlug?: string;
  title?: string;
};

const RecentlyViewed = ({ excludeSlug, title = "Recently viewed" }: Props) => {
  const [items, setItems] = useState<MockProduct[]>([]);

  useEffect(() => {
    const refresh = () => {
      const slugs = loadRecentlyViewed().filter((s) => s !== excludeSlug);
      const all = getAllMockProducts();
      const matches = slugs
        .map((slug) => all.find((p) => p.slug === slug))
        .filter(Boolean) as MockProduct[];
      setItems(matches.slice(0, 8));
    };
    refresh();
    window.addEventListener("pp:recentlyViewed", refresh);
    return () => window.removeEventListener("pp:recentlyViewed", refresh);
  }, [excludeSlug]);

  if (items.length === 0) return null;

  return (
    <section className="mt-16 border-t border-header-border/60 pt-10">
      <div className="mb-5 flex items-end justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-sage font-semibold mb-1.5">
            For you
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
            {title}
          </h2>
        </div>
      </div>
      <ul className="rail-scroll grid grid-flow-col auto-cols-[60%] sm:auto-cols-[36%] md:auto-cols-[26%] lg:auto-cols-[22%] xl:auto-cols-[18%] gap-4 overflow-x-auto pb-2 -mx-4 px-4 snap-x snap-mandatory lg:-mx-0 lg:px-0">
        {items.map((p) => (
          <li key={p.id} className="snap-start">
            <ProductCardPremium product={p} density="compact" />
          </li>
        ))}
      </ul>
    </section>
  );
};

export default RecentlyViewed;
