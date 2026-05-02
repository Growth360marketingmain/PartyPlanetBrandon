import { ArrowRight, ArrowUpRight, Star } from "lucide-react";

export type CategoryProduct = {
  name: string;
  image: string;
  priceRange: string;
  href: string;
  rating?: number;
  reviewCount?: number;
  badge?: string;
};

type ProductCategorySectionProps = {
  title: string;
  seeAllHref?: string;
  products: CategoryProduct[];
  /** Optional supporting copy under the heading */
  description?: string;
};

const createHeadingId = (title: string) =>
  `category-${title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")}-heading`;

/* ------------------------------------------------------------------ */
/*  Stars                                                             */
/* ------------------------------------------------------------------ */

const ProductStars = ({
  rating = 5,
  reviewCount,
}: {
  rating?: number;
  reviewCount?: number;
}) => {
  const normalized = Math.max(0, Math.min(5, Math.round(rating)));
  return (
    <div
      className="flex items-center gap-1.5"
      aria-label={`${normalized} of 5 stars${
        reviewCount ? `, ${reviewCount} reviews` : ""
      }`}
    >
      <div className="flex items-center gap-px" aria-hidden="true">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className={`h-3 w-3 ${
              i < normalized
                ? "fill-sage text-sage"
                : "fill-foreground/10 text-foreground/15"
            }`}
            strokeWidth={1.25}
          />
        ))}
      </div>
      <span className="text-[11px] font-medium text-foreground/55">
        {reviewCount ? `(${reviewCount})` : `(${normalized * 24})`}
      </span>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  Card                                                              */
/* ------------------------------------------------------------------ */

const cardShadow =
  "shadow-[0_1px_0_0_rgba(255,255,255,0.6)_inset,0_10px_30px_-18px_rgba(15,23,42,0.25),0_2px_6px_-2px_rgba(15,23,42,0.08)] hover:shadow-[0_1px_0_0_rgba(255,255,255,0.6)_inset,0_22px_50px_-22px_rgba(15,23,42,0.35),0_6px_14px_-4px_rgba(15,23,42,0.12)]";

const ProductCard = ({ product }: { product: CategoryProduct }) => {
  return (
    <a
      href={product.href}
      aria-label={`View ${product.name}`}
      className={`group flex h-full flex-col overflow-hidden rounded-[20px] bg-card ring-1 ring-black/[0.06] transition-all duration-500 ease-out hover:-translate-y-1 hover:ring-black/[0.10] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage focus-visible:ring-offset-2 focus-visible:ring-offset-background ${cardShadow}`}
    >
      {/* Image area */}
      <div className="relative aspect-square overflow-hidden bg-[hsl(45_38%_98%)]">
        {/* Soft radial backdrop */}
        <span
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_15%,hsl(145_35%_88%/0.35),transparent_60%)]"
        />
        {/* Subtle grain */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              "radial-gradient(hsl(220 15% 20% / 0.05) 1px, transparent 1px)",
            backgroundSize: "3px 3px",
          }}
        />

        {/* Optional badge */}
        {product.badge ? (
          <span className="absolute left-3 top-3 z-10 inline-flex items-center rounded-full bg-foreground px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-background">
            {product.badge}
          </span>
        ) : null}

        {/* Hover affordance */}
        <span
          aria-hidden
          className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-background/95 text-foreground shadow-[0_4px_12px_rgba(0,0,0,0.12)] opacity-0 -translate-y-1 transition-all duration-400 group-hover:opacity-100 group-hover:translate-y-0"
        >
          <ArrowUpRight className="h-4 w-4" strokeWidth={2.25} />
        </span>

        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          decoding="async"
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 50vw"
          className="relative z-[1] h-full w-full object-contain p-6 transition-transform duration-700 ease-out group-hover:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />

        {/* Hairline divider */}
        <span
          aria-hidden
          className="absolute inset-x-4 bottom-0 h-px bg-gradient-to-r from-transparent via-black/10 to-transparent"
        />
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col gap-2.5 p-4 sm:p-5">
        <ProductStars rating={product.rating} reviewCount={product.reviewCount} />

        <h3 className="font-display text-[16px] sm:text-[17px] font-medium leading-[1.2] tracking-[-0.01em] text-foreground line-clamp-2 min-h-[2.4em]">
          {product.name}
        </h3>

        <div className="mt-auto flex items-end justify-between gap-3 pt-2">
          <p className="text-[15px] sm:text-[16px] font-semibold tracking-tight text-foreground">
            {product.priceRange}
          </p>
          <span
            className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-3.5 py-2 text-[12px] font-semibold text-background transition-all duration-300 group-hover:bg-sage group-hover:text-sage-foreground"
          >
            Shop
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </div>
      </div>
    </a>
  );
};

/* ------------------------------------------------------------------ */
/*  Section                                                           */
/* ------------------------------------------------------------------ */

const ProductCategorySection = ({
  title,
  seeAllHref = "#",
  products,
  description,
}: ProductCategorySectionProps) => {
  const headingId = createHeadingId(title);
  if (!products.length) return null;

  return (
    <section aria-labelledby={headingId} className="w-full bg-background">
      <div className="mx-auto w-full max-w-[1450px] px-3 sm:px-4 md:px-6 py-10 sm:py-14 md:py-16">
        {/* Editorial header */}
        <div className="mb-7 sm:mb-9 md:mb-10">
          <div className="flex items-end justify-between gap-4 border-b border-foreground/10 pb-5 sm:pb-6">
            <div className="min-w-0 max-w-2xl">
              <div className="flex items-center gap-3">
                <span className="h-px w-6 bg-sage" aria-hidden />
                <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.26em] text-foreground/60">
                  Shop by category
                </span>
              </div>
              <h2
                id={headingId}
                className="mt-3 font-display text-[26px] sm:text-[34px] md:text-[42px] font-medium tracking-[-0.02em] text-foreground leading-[1.05]"
              >
                {title}
              </h2>
              {description ? (
                <p className="mt-2 text-[13px] sm:text-[14px] leading-relaxed text-foreground/60 max-w-md">
                  {description}
                </p>
              ) : null}
            </div>

            <a
              href={seeAllHref}
              className="group hidden sm:inline-flex shrink-0 items-center gap-2 rounded-full border border-foreground/15 bg-background px-4 py-2 text-[12px] font-semibold text-foreground transition-all duration-300 hover:border-foreground/30 hover:bg-foreground hover:text-background"
            >
              View all
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-45" />
            </a>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
          {products.map((product) => (
            <ProductCard
              key={`${product.name}-${product.href}`}
              product={product}
            />
          ))}
        </div>

        {/* Mobile "view all" */}
        <div className="mt-6 flex sm:hidden">
          <a
            href={seeAllHref}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-foreground/15 bg-background px-4 py-3 text-[13px] font-semibold text-foreground"
          >
            View all
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  );
};

export default ProductCategorySection;
