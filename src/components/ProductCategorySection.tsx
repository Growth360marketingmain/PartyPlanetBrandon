import { useId, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import type { Product } from "@/lib/woo";
import ShopProductCard, { ShopProductCardSkeleton } from "@/components/shop/ShopProductCard";

type SectionShellProps = {
  title: string;
  eyebrow?: string;
  seeAllHref?: string;
  seeAllLabel?: string;
  children: ReactNode;
};

/** Shared heading + grid shell for every homepage product row. */
export const ProductRowShell = ({ title, eyebrow, seeAllHref, seeAllLabel = "Shop all", children }: SectionShellProps) => {
  const headingId = `row-heading-${useId()}`;
  return (
    <section aria-labelledby={headingId} className="w-full bg-background">
      <div className="mx-auto w-full max-w-[1400px] px-4 py-10 md:px-6 md:py-14">
        <div className="mb-6 flex items-end justify-between gap-4 md:mb-8">
          <div className="min-w-0">
            {eyebrow && <p className="mb-1 text-[13px] text-muted-foreground">{eyebrow}</p>}
            <h2 id={headingId} className="text-[22px] font-semibold tracking-[-0.02em] text-foreground sm:text-[26px] md:text-[28px]">
              {title}
            </h2>
          </div>
          {seeAllHref && (
            <Link
              to={seeAllHref}
              className="group inline-flex shrink-0 items-center gap-1 text-[14px] font-medium text-foreground underline decoration-foreground/25 underline-offset-4 transition-colors hover:decoration-foreground"
            >
              {seeAllLabel}
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
            </Link>
          )}
        </div>
        {children}
      </div>
    </section>
  );
};

export const PRODUCT_ROW_GRID = "grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6";

type Props = {
  title: string;
  eyebrow?: string;
  seeAllHref?: string;
  products: Product[];
  /** Render only the product grid (the parent supplies the heading). */
  bare?: boolean;
};

const ProductCategorySection = ({ title, eyebrow, seeAllHref, products, bare = false }: Props) => {
  if (!products.length) return null;
  if (bare) {
    return (
      <div className={PRODUCT_ROW_GRID}>
        {products.map((p) => (
          <ShopProductCard key={p.id} product={p} />
        ))}
      </div>
    );
  }
  return (
    <ProductRowShell title={title} eyebrow={eyebrow} seeAllHref={seeAllHref}>
      <div className={PRODUCT_ROW_GRID}>
        {products.map((p) => (
          <ShopProductCard key={p.id} product={p} />
        ))}
      </div>
    </ProductRowShell>
  );
};

export const ProductRowSkeleton = ({ count = 4, bare = false }: { count?: number; bare?: boolean }) =>
  bare ? (
    <div aria-busy="true" aria-label="Loading products" className={PRODUCT_ROW_GRID}>
      {Array.from({ length: count }).map((_, i) => (
        <ShopProductCardSkeleton key={i} />
      ))}
    </div>
  ) : (
  <section aria-busy="true" aria-label="Loading products" className="w-full bg-background">
    <div className="mx-auto w-full max-w-[1400px] px-4 py-10 md:px-6 md:py-14">
      <div className="mb-8 h-7 w-56 animate-pulse rounded bg-secondary" />
      <div className={PRODUCT_ROW_GRID}>
        {Array.from({ length: count }).map((_, i) => (
          <ShopProductCardSkeleton key={i} />
        ))}
      </div>
    </div>
  </section>
);

export default ProductCategorySection;
