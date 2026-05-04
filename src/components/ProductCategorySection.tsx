import { ArrowRight, Star } from "lucide-react";

export type CategoryProduct = {
  name: string;
  image: string;
  priceRange: string;
  href: string;
  rating?: number;
  reviewCount?: number;
};

type ProductCategorySectionProps = {
  title: string;
  seeAllHref?: string;
  products: CategoryProduct[];
};

const createHeadingId = (title: string) =>
  `category-${title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")}-heading`;

const ProductStars = ({
  rating = 5,
  reviewCount,
}: {
  rating?: number;
  reviewCount?: number;
}) => {
  const normalizedRating = Math.max(0, Math.min(5, Math.round(rating)));

  return (
    <div
      className="flex items-center gap-1 text-muted-foreground"
      aria-label={`${normalizedRating} out of 5 stars${
        reviewCount ? `, ${reviewCount} reviews` : ""
      }`}
    >
      <div className="flex items-center gap-0.5" aria-hidden="true">
        {Array.from({ length: 5 }).map((_, index) => (
          <Star
            key={index}
            className={`h-3.5 w-3.5 ${
              index < normalizedRating
                ? "fill-sage text-sage"
                : "text-muted-foreground/25"
            }`}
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

const TILE_PALETTE = [
  "hsl(var(--logo-yellow) / 0.14)",
  "hsl(var(--logo-pink) / 0.14)",
  "hsl(var(--logo-blue) / 0.14)",
  "hsl(var(--logo-green) / 0.14)",
  "hsl(var(--logo-purple) / 0.14)",
  "hsl(var(--logo-red) / 0.12)",
];

const ProductCard = ({ product, index }: { product: CategoryProduct; index: number }) => {
  const tileBg = TILE_PALETTE[index % TILE_PALETTE.length];
  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-foreground/10 bg-card shadow-[0_2px_4px_-2px_rgba(15,23,42,0.06),0_12px_28px_-18px_rgba(15,23,42,0.18)] transition-all duration-300 hover:-translate-y-1 hover:border-foreground/20 hover:shadow-[0_8px_16px_-6px_rgba(15,23,42,0.1),0_24px_48px_-20px_rgba(15,23,42,0.28)]">
      <a
        href={product.href}
        aria-label={`View options for ${product.name}`}
        className="relative block overflow-hidden border-b border-foreground/10"
        style={{ backgroundColor: tileBg }}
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
            className="absolute inset-0 h-full w-full object-contain p-6 transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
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

        <p className="text-[15px] font-bold text-[hsl(var(--logo-red))]">
          {product.priceRange}
        </p>

        <a
          href={product.href}
          className="mt-2 inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full bg-foreground text-[12px] font-bold uppercase tracking-[0.1em] text-background shadow-[0_6px_16px_-8px_rgba(15,23,42,0.45)] transition-all hover:bg-[hsl(var(--logo-purple))] hover:shadow-[0_10px_22px_-10px_hsl(var(--logo-purple)/0.7)]"
        >
          Select Options
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
};

const ProductCategorySection = ({
  title,
  seeAllHref = "#",
  products,
}: ProductCategorySectionProps) => {
  const headingId = createHeadingId(title);

  if (!products.length) {
    return null;
  }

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
              {title}
            </h2>
          </div>
          <a
            href={seeAllHref}
            className="
              group inline-flex shrink-0 items-center gap-1.5 rounded-full
              px-3 py-2 text-[13px] font-semibold text-foreground
              transition duration-300 ease-out
              hover:bg-sage-soft hover:text-sage
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage/50
              focus-visible:ring-offset-2 focus-visible:ring-offset-background
              sm:text-[14px]
            "
          >
            All Products
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </a>
        </div>

        <div className="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
          {products.map((product, idx) => (
            <ProductCard key={`${product.name}-${product.href}`} product={product} index={idx} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProductCategorySection;
