import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useDbProducts, dbRowToProduct, type Product } from "@/lib/woo";
import ShopProductCard from "@/components/shop/ShopProductCard";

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

export const SimilarProducts = ({ product, count = 4 }: Props) => {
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
    <section aria-labelledby="similar-products" className="mt-16 md:mt-20">
      <div className="mb-6 flex items-end justify-between gap-3">
        <h2
          id="similar-products"
          className="text-[20px] font-semibold tracking-[-0.015em] text-foreground sm:text-[22px]"
        >
          You may also like
        </h2>
        <Link
          to={viewMoreHref}
          className="group inline-flex shrink-0 items-center gap-1 text-[14px] font-medium text-foreground underline decoration-foreground/25 underline-offset-4 transition-colors hover:decoration-foreground"
        >
          View more {headerKeyword !== "this" ? headerKeyword.toLowerCase() : ""}
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-4 sm:gap-x-5">
        {items.map((p) => (
          <ShopProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
};

export default SimilarProducts;