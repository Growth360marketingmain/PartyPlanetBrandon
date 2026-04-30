import { Link } from "react-router-dom";
import { useCategories } from "@/lib/woo";

export const SuggestedCategories = ({ heading = "Popular categories" }: { heading?: string }) => {
  const categories = useCategories();
  return (
    <div>
      <h3 className="mb-3 text-[12px] font-bold uppercase tracking-[0.14em] text-foreground/60">
        {heading}
      </h3>
      <div className="flex flex-wrap gap-2">
        {categories.map((c) => (
          <Link
            key={c.slug}
            to={`/shop?category=${c.slug}`}
            className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[13px] font-medium text-foreground ring-1 ring-black/[0.06] shadow-sm transition-all hover:-translate-y-0.5 hover:ring-sage/30"
          >
            <span aria-hidden>{c.emoji}</span>
            {c.label}
          </Link>
        ))}
      </div>
    </div>
  );
};

export default SuggestedCategories;