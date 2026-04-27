import { ChevronRight, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import type { CategoryNode } from "@/config/categories";
import { categoryHref } from "@/config/categories";

type Props = {
  node: CategoryNode;
  trail: CategoryNode[];
  productCount: number;
};

/** Slim hero for L2/L3 — keeps focus on the product grid. */
const SubCategoryHero = ({ node, trail, productCount }: Props) => {
  const parent = trail.length > 1 ? trail[trail.length - 2] : null;
  return (
    <section className="border-b border-header-border/60 pb-6 mb-6">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-xs text-foreground/60 mb-3">
        <Link to="/" className="hover:text-foreground transition-colors">Home</Link>
        {trail.map((n, i) => (
          <span key={n.slug} className="flex items-center gap-1">
            <ChevronRight className="h-3 w-3" />
            {i === trail.length - 1 ? (
              <span className="font-medium text-foreground">{n.name}</span>
            ) : (
              <Link to={categoryHref(n.slug)} className="hover:text-foreground transition-colors">
                {n.name}
              </Link>
            )}
          </span>
        ))}
      </nav>
      {parent && (
        <Link
          to={categoryHref(parent.slug)}
          className="inline-flex items-center gap-1 text-xs text-foreground/60 hover:text-foreground transition-colors mb-2"
        >
          <ArrowLeft className="h-3 w-3" />
          Back to {parent.name}
        </Link>
      )}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-foreground tracking-tight leading-tight">
            {node.name}
          </h1>
          {node.description && (
            <p className="mt-2 max-w-2xl text-sm sm:text-base text-foreground/70 leading-relaxed">
              {node.description}
            </p>
          )}
        </div>
        <p className="text-sm text-foreground/60">
          <span className="font-semibold text-foreground">{productCount}</span> {productCount === 1 ? "item" : "items"}
        </p>
      </div>
    </section>
  );
};

export default SubCategoryHero;
