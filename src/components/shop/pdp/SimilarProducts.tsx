import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Wand2 } from "lucide-react";
import { useDbProducts, dbRowToProduct, type Product } from "@/lib/woo";
import { proxifyImageUrl, imageFallbackUrl } from "@/lib/image-proxy";

const STOP = new Set([
  "the","a","an","and","or","with","for","of","in","on","to","by",
  "balloon","balloons","foil","mylar","latex","super","shape","size",
  "inch","inches","ft","cm","mm","party","bag","pack","piece","pcs","ct",
  "set","decoration","decorations","supplies","supply","kit",
  "small","large","medium","mini","jumbo","standard",
]);

/** Pull the most distinctive tokens out of the product name. */
function keywordsFromName(name: string): string[] {
  return name
    .toLowerCase()
    .replace(/[#"'’"().,/\\:;!?]/g, " ")
    .replace(/\b\d+(?:\.\d+)?\s*(?:in|inch|inches|ft|cm|mm)?\b/g, " ")
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 3 && !STOP.has(t) && !/^\d+$/.test(t));
}

interface Props {
  product: Product;
  count?: number;
}

export const SimilarProducts = ({ product, count = 3 }: Props) => {
  const tokens = useMemo(() => keywordsFromName(product.name), [product.name]);
  // Prefer a multi-word phrase like "t rex" / "jurassic world" — fall back to
  // the single most distinctive token, then to the primary category.
  const searchTerm = useMemo(() => {
    if (tokens.length >= 2) return `${tokens[0]} ${tokens[1]}`;
    return tokens[0] ?? "";
  }, [tokens]);
  const fallbackTerm = tokens[0] ?? "";

  // Query 1: keyword/theme match across the whole catalog.
  const byKeyword = useDbProducts(
    searchTerm
      ? { search: searchTerm, perPage: count + 4, sort: "popular" }
      : { perPage: 0 },
  );
  // Query 2: same category (fills in when keyword search is sparse).
  const byCategory = useDbProducts(
    product.category
      ? { category: product.category, includeChildren: true, perPage: count + 4, sort: "popular" }
      : { perPage: 0 },
  );
  // Query 3: single-word fallback if the phrase search came back empty.
  const byFallback = useDbProducts(
    fallbackTerm && fallbackTerm !== searchTerm
      ? { search: fallbackTerm, perPage: count + 4, sort: "popular" }
      : { perPage: 0 },
  );

  const items = useMemo(() => {
    const seen = new Set<string>([product.id, product.slug]);
    const out: Product[] = [];
    const push = (rows: typeof byKeyword.rows) => {
      for (const r of rows) {
        const p = dbRowToProduct(r);
        if (seen.has(p.id) || seen.has(p.slug)) continue;
        seen.add(p.id);
        seen.add(p.slug);
        out.push(p);
        if (out.length >= count) break;
      }
    };
    push(byKeyword.rows);
    if (out.length < count) push(byFallback.rows);
    if (out.length < count) push(byCategory.rows);
    return out;
  }, [byKeyword.rows, byCategory.rows, byFallback.rows, product.id, product.slug, count]);

  if (items.length === 0) return null;

  const headerKeyword = tokens[0]
    ? tokens[0].charAt(0).toUpperCase() + tokens[0].slice(1)
    : product.categoryLabel || "this";

  // "View more" links to a search for the matched theme so the user lands on
  // a full grid of similar items.
  const viewMoreHref = searchTerm
    ? `/search?q=${encodeURIComponent(searchTerm)}`
    : product.category
      ? `/shop/${product.category}`
      : "/shop";

  return (
    <section
      aria-labelledby="similar-products"
      className="mt-16 md:mt-20"
    >
      <div className="rounded-2xl border border-border-subtle bg-card/40 px-4 py-5 sm:px-6 sm:py-6">
        <div className="mb-5 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-sage">
              <Wand2 className="h-3 w-3" strokeWidth={2.25} />
              You might also like
            </p>
            <h2
              id="similar-products"
              className="mt-1.5 font-display text-[18px] sm:text-[20px] font-medium leading-tight tracking-[-0.01em] text-foreground"
            >
              More <em className="not-italic font-display italic text-sage">{headerKeyword}</em> picks
            </h2>
          </div>
          <Link
            to={viewMoreHref}
            className="group inline-flex shrink-0 items-center gap-1 text-[12px] font-semibold text-sage transition-colors hover:text-sage/80"
          >
            View more
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0" />
          </Link>
        </div>
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          {items.map((p) => {
            const sale = p.salePrice;
            return (
              <Link
                key={p.id}
                to={`/product/${p.slug}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-border-subtle bg-background transition-all hover:-translate-y-0.5 hover:border-sage/40 hover:shadow-[0_8px_24px_-12px_hsl(var(--sage)/0.35)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <div className="relative aspect-square w-full overflow-hidden bg-bg-warm">
                  <img
                    src={proxifyImageUrl(p.images[0])}
                    alt={p.name}
                    loading="lazy"
                    decoding="async"
                    sizes="(min-width: 1024px) 22vw, (min-width: 640px) 30vw, 45vw"
                    onError={(e) => {
                      const fallback = imageFallbackUrl(p.images[0]);
                      if (fallback && e.currentTarget.src !== fallback) {
                        e.currentTarget.src = fallback;
                      }
                    }}
                    className="absolute inset-0 h-full w-full object-contain p-2 transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                </div>
                <div className="flex flex-1 flex-col gap-1 p-2.5">
                  <h3 className="font-product-title line-clamp-2 text-[13px] font-semibold leading-snug tracking-[-0.01em] text-foreground group-hover:text-sage">
                    {p.name}
                  </h3>
                  <div className="mt-auto flex items-baseline gap-1.5 text-[12px]">
                    {sale ? (
                      <>
                        <span className="font-semibold text-foreground">${sale.toFixed(2)}</span>
                        <span className="text-foreground/40 line-through">${p.price.toFixed(2)}</span>
                      </>
                    ) : (
                      <span className="font-semibold text-foreground">${p.price.toFixed(2)}</span>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default SimilarProducts;