import { Star } from "lucide-react";

export type CategoryProduct = {
  name: string;
  image: string;
  priceRange: string;
  href: string;
};

type ProductCategorySectionProps = {
  title: string;
  seeAllHref?: string;
  products: CategoryProduct[];
};

const ProductCategorySection = ({
  title,
  seeAllHref = "#",
  products,
}: ProductCategorySectionProps) => {
  const headingId = `category-${title.toLowerCase().replace(/\s+/g, "-")}-heading`;

  return (
    <section aria-labelledby={headingId} className="w-full bg-background">
      <div className="mx-auto w-full max-w-[1450px] px-3 sm:px-4 md:px-6 py-6 sm:py-8 md:py-10">
        <div className="mb-4 sm:mb-5 flex items-end justify-between gap-4">
          <h2
            id={headingId}
            className="text-[20px] sm:text-[22px] md:text-[26px] font-bold tracking-tight text-foreground"
          >
            {title}
          </h2>
          <a
            href={seeAllHref}
            className="shrink-0 text-[13px] sm:text-[14px] font-medium text-foreground underline underline-offset-4 decoration-foreground/40 transition-colors hover:decoration-foreground"
          >
            All Products
          </a>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
          {products.map((product) => (
            <a
              key={product.name}
              href={product.href}
              className="group flex flex-col overflow-hidden rounded-[12px] bg-white ring-1 ring-black/[0.06] shadow-[0_2px_8px_-2px_rgba(0,0,0,0.06),0_8px_20px_-12px_rgba(0,0,0,0.12)] transition-all duration-500 ease-out hover:-translate-y-0.5 hover:ring-sage/30 hover:shadow-[0_8px_16px_-4px_rgba(0,0,0,0.08),0_24px_40px_-16px_rgba(0,0,0,0.18)]"
            >
              <div className="relative aspect-square w-full overflow-hidden bg-white">
                <img
                  src={product.image}
                  alt={product.name}
                  loading="lazy"
                  className="h-full w-full object-contain p-4 transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
              </div>

              <div className="flex flex-1 flex-col gap-2 px-3 sm:px-4 pb-3 sm:pb-4 pt-1">
                <h3 className="line-clamp-2 text-[14px] sm:text-[15px] font-semibold text-foreground">
                  {product.name}
                </h3>

                <div className="flex items-center gap-0.5" aria-hidden>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className="h-3.5 w-3.5 text-muted-foreground/40"
                      strokeWidth={1.5}
                    />
                  ))}
                </div>

                <p className="text-[14px] sm:text-[15px] font-semibold text-sage">
                  {product.priceRange}
                </p>

                <span
                  role="button"
                  className="mt-1 inline-flex w-full items-center justify-center rounded-md bg-sage px-3 py-2 text-[13px] sm:text-[14px] font-medium text-sage-foreground transition-colors hover:bg-sage/90"
                >
                  Select Options
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProductCategorySection;