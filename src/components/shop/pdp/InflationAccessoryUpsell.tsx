import { isMylarBalloon } from "@/lib/woo";
import { Plus, Anchor } from "lucide-react";
import { Link } from "react-router-dom";
import { useDbProducts, dbRowToProduct } from "@/lib/woo/useDbProducts";
import { useCart } from "@/lib/woo";
import { ProductImage } from "@/components/shop/ProductImage";

/**
 * Shown on balloon PDPs once the shopper picks "Inflated".
 * Inflated balloons float away without a weight, so suggest weights (and
 * balloon bags) up front — buying them here avoids paying extra in store.
 */
export function InflationAccessoryUpsell({ excludeProductId }: { excludeProductId?: string }) {
  const { addItem } = useCart();
  // Weights live under the (visible) balloon-accessories category — the
  // `balloon-weights` slug itself is builder-only and returns nothing.
  const { rows: accessoryRows } = useDbProducts({
    category: "balloon-accessories",
    includeChildren: true,
    perPage: 60,
    sort: "featured",
  });
  // Balloon transport / drop bags aren't in that category, so search for them.
  const { rows: bagRows } = useDbProducts({ search: "balloon bag", perPage: 24 });

  const weights = accessoryRows
    .map((r) => dbRowToProduct(r))
    .filter((p) => p.inStock && p.id !== excludeProductId && /weight/i.test(p.name));

  const bags = bagRows
    .map((r) => dbRowToProduct(r))
    .filter(
      (p) =>
        p.inStock &&
        p.id !== excludeProductId &&
        /bag/i.test(p.name) &&
        /balloon/i.test(p.name) &&
        !/gift bag/i.test(p.name),
    );

  const seen = new Set<string>();
  const products = [...weights.slice(0, 8), ...bags.slice(0, 4)].filter((p) => {
    if (seen.has(p.id)) return false;
    seen.add(p.id);
    return true;
  });

  if (!products.length) return null;


  return (
    <section className="rounded-xl bg-sage-soft/30 p-3 ring-1 ring-header-border/60">
      <div className="mb-1 flex items-center gap-2">
        <Anchor className="h-4 w-4 shrink-0 text-sage" strokeWidth={2.25} />
        <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-foreground/70">
          Add a balloon weight or bag
        </p>
      </div>
      <p className="mb-2.5 text-[11.5px] leading-snug text-foreground/65">
        Inflated balloons float away without a weight. Add one now so you're not charged extra at
        pickup.
      </p>
      <div className="-mx-1 flex snap-x snap-mandatory gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:thin]">
        {products.map((product) => {
          const price = product.salePrice ?? product.price;
          if (isMylarBalloon(product)) return null;
          return (
            <div
              key={product.id}
              className="flex w-[132px] shrink-0 snap-start flex-col rounded-[10px] bg-white p-2 ring-1 ring-header-border/60"
            >
              <Link
                to={`/product/${product.slug}`}
                className="relative block aspect-square overflow-hidden rounded-md bg-secondary"
              >
                <ProductImage
                  src={product.images[0]}
                  alt={product.name}
                  loading="lazy"
                  width={256}
                  height={256}
                  sizes="128px"
                  className="h-full w-full"
                  imgClassName="h-full w-full object-contain p-2 mix-blend-multiply"
                />
              </Link>
              <Link
                to={`/product/${product.slug}`}
                className="mt-1.5 line-clamp-2 min-h-[30px] text-[11.5px] font-semibold leading-tight text-foreground hover:underline"
              >
                {product.name}
              </Link>
              <div className="mt-1 flex items-center justify-between gap-1">
                <span className="text-[12.5px] font-bold text-sage tabular-nums">
                  ${price.toFixed(2)}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    addItem({
                      productId: product.id,
                      slug: product.slug,
                      name: product.name,
                      image: product.images[0],
                      price,
                      category: product.category,
                      categorySlugs: product.categorySlugs,
                    })
                  }
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-foreground text-background transition-colors hover:bg-foreground/90"
                  aria-label={`Add ${product.name} to cart`}
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default InflationAccessoryUpsell;
