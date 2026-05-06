import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Wand2 } from "lucide-react";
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
      className="mt-20 md:mt-24"
    >
      <div className="overflow-hidden rounded-[28px] border border-border-subtle bg-[linear-gradient(180deg,hsl(var(--sage-soft)/0.35),transparent_55%)] px-5 pb-8 pt-7 sm:px-8 sm:pb-10 sm:pt-9">
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-[60ch]">
            <p className="inline-flex items-center gap-1.5 rounded-full bg-sage/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-sage ring-1 ring-sage/20">
              <Wand2 className="h-3 w-3" strokeWidth={2.25} />
              You might also like
            </p>
            <h2
              id="similar-products"
              className="mt-3 font-display text-[24px] sm:text-[28px] md:text-[32px] font-medium leading-[1.1] tracking-[-0.02em] text-foreground"
            >
              More <em className="not-italic font-display italic text-sage">{headerKeyword}</em> picks
            </h2>
            <p className="mt-2 text-[13.5px] leading-snug text-foreground/60">
              Hand-picked matches based on theme and category — perfect to round out your party.
            </p>
          </div>
          <Link
            to={viewMoreHref}
            className="group inline-flex h-10 shrink-0 items-center gap-1.5 self-start rounded-full border border-sage/30 bg-background px-4 text-[12.5px] font-semibold uppercase tracking-[0.1em] text-sage transition-colors hover:bg-sage hover:text-sage-foreground sm:self-auto"
          >
            View more
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-3">
          {items.map((p) => (
            <RecentlyViewedCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default SimilarProducts;