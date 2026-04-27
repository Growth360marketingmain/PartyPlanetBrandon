import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { getCategoryMeta } from "@/config/categoryMeta";
import type { CategoryNode } from "@/config/categories";
import { categoryHref } from "@/config/categories";
import QuickShopChips from "./QuickShopChips";

type Props = {
  node: CategoryNode;
  trail: CategoryNode[];
  productCount: number;
};

/**
 * Premium L1 hero — large, image-led, branded with the category's accent.
 * Used only for top-level categories. Sub-categories get the slim variant.
 */
const CategoryHero = ({ node, trail, productCount }: Props) => {
  const meta = getCategoryMeta(node.slug);
  const Icon = meta.icon;
  const accentBg = `hsl(${meta.accent})`;

  return (
    <section
      className="relative overflow-hidden rounded-3xl border border-header-border/60"
      style={{
        background: `linear-gradient(110deg, ${accentBg} 0%, hsl(var(--background)) 65%)`,
      }}
    >
      <div className="relative grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-6 lg:gap-10 px-6 sm:px-10 lg:px-12 py-8 sm:py-10 lg:py-14">
        {/* Left: copy */}
        <div className="flex flex-col justify-center">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-xs text-foreground/60 mb-4">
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

          <div className="inline-flex items-center gap-2 self-start rounded-full bg-background/80 backdrop-blur-sm border border-header-border/60 px-3 py-1.5 mb-5">
            <Icon className="h-3.5 w-3.5 text-foreground" />
            <span className="text-[11px] uppercase tracking-[0.18em] font-semibold text-foreground/70">
              {node.name}
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-foreground tracking-tight leading-[1.05]">
            {node.name}.
          </h1>
          <p className="mt-4 max-w-xl text-base sm:text-lg text-foreground/70 leading-relaxed">
            {node.description ?? meta.tagline}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center rounded-full bg-foreground text-background px-4 py-1.5 text-xs font-semibold">
              {productCount} {productCount === 1 ? "item" : "items"}
            </span>
            <QuickShopChips />
          </div>
        </div>

        {/* Right: imagery */}
        <div className="relative hidden lg:block">
          <div className="absolute inset-0 rounded-2xl overflow-hidden shadow-card-hover">
            <img
              src={meta.image}
              alt=""
              className="h-full w-full object-cover"
              loading="eager"
            />
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(135deg, transparent 60%, ${accentBg} 100%)`,
                mixBlendMode: "multiply",
                opacity: 0.35,
              }}
            />
          </div>
          {/* Floating accent disc */}
          <div
            className="absolute -bottom-6 -right-6 h-24 w-24 rounded-full blur-2xl opacity-60"
            style={{ background: accentBg }}
            aria-hidden
          />
        </div>
      </div>
    </section>
  );
};

export default CategoryHero;
