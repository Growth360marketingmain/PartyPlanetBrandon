import { useId } from "react";
import { ArrowRight, Star, Ghost } from "lucide-react";
import { useHalloweenSeason } from "@/lib/season/halloween";

// ─── Types ────────────────────────────────────────────────────────────────────

export type CategoryProduct = {
  name: string;
  image: string;
  priceRange: string;
  href: string;
  rating?: number;
  reviewCount?: number;
  /** Optional stock line, e.g. "In stock". */
  availability?: string;
  /** "cover" for styled scene photography; catalog photos stay "contain". */
  imageFit?: "contain" | "cover";
};

type ProductCategorySectionProps = {
  title: string;
  seeAllHref?: string;
  products: CategoryProduct[];
};

// ─── Sub-components ───────────────────────────────────────────────────────────

const ProductStars = ({
  rating = 5,
  reviewCount,
}: {
  rating?: number;
  reviewCount?: number;
}) => {
  const clamped = Math.max(0, Math.min(5, Math.round(rating)));

  return (
    <div
      className="flex items-center gap-1 text-muted-foreground"
      aria-label={`${clamped} out of 5 stars${reviewCount ? `, ${reviewCount} reviews` : ""}`}
    >
      <div className="flex items-center gap-0.5" aria-hidden>
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className={`h-3.5 w-3.5 ${i < clamped ? "fill-sage text-sage" : "text-muted-foreground/25"}`}
            strokeWidth={1.5}
          />
        ))}
      </div>
      {reviewCount ? (
        <span className="text-[11px] font-medium text-muted-foreground/70">
          ({reviewCount})
        </span>
      ) : null}
    </div>
  );
};

export const ProductCard = ({ product }: { product: CategoryProduct }) => (
  <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-foreground/10 bg-card
    shadow-[0_2px_4px_-2px_rgba(15,23,42,0.06),0_12px_28px_-18px_rgba(15,23,42,0.18)]
    transition-all duration-300
    hover:-translate-y-1 hover:border-foreground/20
    hover:shadow-[0_8px_16px_-6px_rgba(15,23,42,0.1),0_24px_48px_-20px_rgba(15,23,42,0.28)]">
    <a
      href={product.href}
      aria-label={`View options for ${product.name}`}
      className="relative block overflow-hidden border-b border-foreground/10 bg-white"
    >
      <div className="relative aspect-square w-full overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          decoding="async"
          width={1250}
          height={1250}
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 50vw"
          className={`absolute inset-0 h-full w-full ${product.imageFit === "cover" ? "object-cover" : "object-contain p-6"}
            transition-transform duration-500 ease-out
            group-hover:scale-[1.04]
            motion-reduce:transition-none motion-reduce:group-hover:scale-100`}
        />
      </div>
    </a>

    <div className="flex flex-1 flex-col gap-2 p-4">
      <a href={product.href} className="block">
        <h3 className="line-clamp-2 min-h-[2.6em] text-[14px] font-semibold leading-snug text-foreground transition-colors group-hover:text-[hsl(var(--logo-purple))]">
          {product.name}
        </h3>
      </a>

      <div className="min-h-[16px]">
        <ProductStars rating={product.rating} reviewCount={product.reviewCount} />
      </div>

      <p className="min-h-[1.4em] text-[15px] font-bold text-foreground">{product.priceRange}</p>
      {product.availability ? (
        <p className="-mt-1 text-[12px] font-medium text-muted-foreground">{product.availability}</p>
      ) : null}

      <a
        href={product.href}
        className="btn-base mt-2 inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-[10px] border border-sage bg-sage text-[14px] font-semibold tracking-[-0.01em] text-sage-foreground shadow-[inset_0_1px_0_hsl(0_0%_100%/0.16),0_1px_2px_hsl(var(--sage)/0.25)] hover:-translate-y-px hover:bg-sage/92 active:scale-[0.975] focus-visible:outline-none"
      >
        Select Options
        <ArrowRight className="h-3.5 w-3.5" aria-hidden />
      </a>
    </div>
  </div>
);

// ─── Main component ───────────────────────────────────────────────────────────

const ProductCategorySection = ({
  title,
  seeAllHref = "#",
  products,
}: ProductCategorySectionProps) => {
  // useId produces a stable, SSR-safe ID — better than manually slugifying the title.
  const id = useId();
  const headingId = `category-heading-${id}`;
  const halloweenOn = useHalloweenSeason().active;

  if (!products.length) return null;

  return (
    <section aria-labelledby={headingId} className="w-full bg-background">
      <div className="mx-auto w-full max-w-[1450px] px-3 py-7 sm:px-4 sm:py-9 md:px-6 md:py-11">

        <div className="mb-5 flex items-end justify-between gap-4 sm:mb-6">
          <div>
            <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-sage">
              Shop by category
            </p>
            <h2
              id={headingId}
              className="text-[22px] font-bold tracking-tight text-foreground sm:text-[26px] md:text-[30px]"
            >
              {halloweenOn && /halloween|costume|spooky/i.test(title) ? (
                <span className="inline-flex items-center gap-2">
                  <Ghost aria-hidden className="h-[0.9em] w-[0.9em] shrink-0 text-hw-orange" />
                  <span className="bg-gradient-to-r from-hw-orange to-hw-purple bg-clip-text text-transparent">{title}</span>
                </span>
              ) : (
                title
              )}
            </h2>
          </div>
          <a
            href={seeAllHref}
            className="group inline-flex shrink-0 items-center gap-1.5 rounded-full
              px-3 py-2 text-[13px] font-semibold text-foreground
              transition duration-300 ease-out
              hover:bg-sage-soft hover:text-sage
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage/50
              focus-visible:ring-offset-2 focus-visible:ring-offset-background
              sm:text-[14px]"
          >
            All Products
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />
          </a>
        </div>

        <div className="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
          {products.map((product) => (
            // href is the stable unique key — more reliable than name which can repeat
            <ProductCard key={product.href} product={product} />
          ))}
        </div>

      </div>
    </section>
  );
};

export default ProductCategorySection;
