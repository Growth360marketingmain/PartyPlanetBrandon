import { useMemo } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { useDbProducts, dbRowToProduct, type Product } from "@/lib/woo";
import RecentlyViewedCard from "./RecentlyViewedCard";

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

export const SimilarProducts = ({ product, count = 8 }: Props) => {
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

  return (
    <section
      aria-labelledby="similar-products"
      className="mt-20 md:mt-24"
    >
      <div className="mb-8 flex items-end justify-between gap-4 border-b border-border-subtle pb-5">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-sage">
            <Sparkles className="h-3 w-3" strokeWidth={2.25} />
            More like this
          </p>
          <h2
            id="similar-products"
            className="mt-2 font-display text-[26px] sm:text-[30px] md:text-[34px] font-medium tracking-[-0.02em] text-foreground"
          >
            More <em className="not-italic font-display italic text-sage">{headerKeyword}</em> picks
          </h2>
        </div>
        {product.category && (
          <a
            href={`/shop/${product.category}`}
            className="inline-flex shrink-0 items-center gap-1.5 text-[12.5px] font-medium text-foreground/70 transition-colors hover:text-sage"
          >
            Shop {product.categoryLabel || "category"} <ArrowRight className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
      <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((p) => (
          <RecentlyViewedCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
};

export default SimilarProducts;