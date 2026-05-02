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

const ProductCard = ({ product }: { product: CategoryProduct }) => {
  return (
    <a
      href={product.href}
      aria-label={`View options for ${product.name}`}
      className="
        group flex min-h-full flex-col overflow-hidden rounded-2xl bg-card
        ring-1 ring-foreground/[0.08]
        shadow-[0_8px_30px_-22px_rgba(0,0,0,0.45)]
        transition duration-300 ease-out
        hover:-translate-y-1 hover:ring-sage/30
        hover:shadow-[0_18px_45px_-28px_rgba(0,0,0,0.55)]
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage/60
        focus-visible:ring-offset-2 focus-visible:ring-offset-background
      "
    >
      <div className="relative aspect-square overflow-hidden bg-white">
        <div
          aria-hidden="true"
          className="absolute inset-3 rounded-2xl bg-gradient-to-br from-sage-soft/35 via-transparent to-background/40"
        />
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          decoding="async"
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 50vw"
          className="
            relative z-10 h-full w-full object-contain p-5
            transition duration-500 ease-out
            group-hover:scale-[1.045]
            motion-reduce:transition-none motion-reduce:group-hover:scale-100
          "
        />
      </div>

      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <h3 className="line-clamp-2 min-h-[2.6em] text-[14px] font-semibold leading-snug text-foreground sm:text-[15px]">
          {product.name}
        </h3>

        <div className="mt-2">
          <ProductStars
            rating={product.rating}
            reviewCount={product.reviewCount}
          />
        </div>

        <div className="mt-3 flex flex-1 flex-col justify-end gap-3">
          <p className="text-[15px] font-bold tracking-tight text-sage sm:text-[16px]">
            {product.priceRange}
          </p>
          <span
            className="
              inline-flex w-full items-center justify-center gap-2 rounded-xl
              bg-sage px-3 py-2.5 text-[13px] font-semibold text-sage-foreground
              opacity-0 translate-y-1
              transition-all duration-300 ease-out
              group-hover:opacity-100 group-hover:translate-y-0 group-hover:bg-sage/90
              focus-within:opacity-100 focus-within:translate-y-0
            "
          >
            Select Options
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

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
          {products.map((product) => (
            <ProductCard key={`${product.name}-${product.href}`} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProductCategorySection;
