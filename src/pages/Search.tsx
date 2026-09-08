import { useEffect, useState, useMemo } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { ArrowUpDown, Sparkles, FileText, TrendingUp, ArrowRight } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SuggestedCategories from "@/components/search/SuggestedCategories";
import ProductGrid from "@/components/shop/ProductGrid";
import EmptyState from "@/components/shop/EmptyState";
import { useProducts } from "@/lib/woo";
import { suggestCorrection } from "@/lib/search/search-utils";
import { suggestPages } from "@/lib/search/pages";
import { usePopularSearches, logSearch } from "@/lib/search/popular";
import { cn } from "@/lib/utils";

const SORT_OPTIONS: { label: string; value: NonNullable<Parameters<typeof useProducts>[0]["sort"]> }[] = [
  { label: "Relevance", value: "featured" },
  { label: "Price: Low to High", value: "price-asc" },
  { label: "Price: High to Low", value: "price-desc" },
  { label: "Newest", value: "newest" },
  { label: "Popular", value: "rating" },
];

const Search = () => {
  const [params, setParams] = useSearchParams();
  const urlQ = params.get("q") ?? "";
  const urlSort = (params.get("sort") as any) ?? "featured";
  const [query, setQuery] = useState(urlQ);
  const [sort, setSort] = useState<typeof SORT_OPTIONS[number]["value"]>(
    SORT_OPTIONS.some((s) => s.value === urlSort) ? urlSort : "featured"
  );

  // Sync local state when the URL query/sort changes (e.g. navigating from
  // one /search?q=foo result page to /search?q=bar via the header search).
  useEffect(() => {
    setQuery((prev) => (prev === urlQ ? prev : urlQ));
  }, [urlQ]);
  useEffect(() => {
    const next = SORT_OPTIONS.some((s) => s.value === urlSort)
      ? urlSort
      : "featured";
    setSort((prev) => (prev === next ? prev : next));
  }, [urlSort]);

  // Debounce URL sync
  useEffect(() => {
    const t = setTimeout(() => {
      const next = new URLSearchParams();
      if (query.trim()) next.set("q", query.trim());
      if (sort && sort !== "featured") next.set("sort", sort);
      const currentQ = params.get("q") ?? "";
      const currentSort = params.get("sort") ?? "";
      const nextQ = next.get("q") ?? "";
      const nextSort = next.get("sort") ?? "";
      if (currentQ !== nextQ || currentSort !== nextSort) {
        setParams(next, { replace: true });
      }
    }, 200);
    return () => clearTimeout(t);
  }, [query, sort, setParams, params]);

  const trimmed = query.trim();
  const { products, total } = useProducts({
    search: trimmed,
    sort,
    perPage: 48,
  });
  const popular = useProducts({ sort: "rating", perPage: 8 }).products;

  const suggestion = useMemo(
    () => (trimmed ? suggestCorrection(trimmed) : undefined),
    [trimmed]
  );

  const pageHits = useMemo(() => (trimmed ? suggestPages(trimmed, 4) : []), [trimmed]);
  const popularTerms = usePopularSearches();

  // Log the search term (debounced by the URL sync above).
  useEffect(() => {
    if (!trimmed) return;
    const t = setTimeout(() => logSearch(trimmed, total), 900);
    return () => clearTimeout(t);
  }, [trimmed, total]);

  const pagesBlock = pageHits.length > 0 && (
    <div className="rounded-2xl border border-header-border bg-white p-4 sm:p-5">
      <div className="mb-3 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-foreground/50">
        <FileText className="h-3.5 w-3.5" />
        Help & info
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {pageHits.map((pg) => (
          <Link
            key={pg.href}
            to={pg.href}
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-sage-soft/40"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sage-soft/60">
              <FileText className="h-4 w-4 text-foreground/60" />
            </span>
            <span className="flex-1">
              <span className="block text-[14px] font-semibold text-foreground">{pg.title}</span>
              <span className="block text-[12px] text-foreground/55">{pg.description}</span>
            </span>
            <ArrowRight className="h-4 w-4 text-foreground/30" />
          </Link>
        ))}
      </div>
    </div>
  );

  const trendingBlock = popularTerms.length > 0 && (
    <div>
      <div className="mb-3 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-foreground/50">
        <TrendingUp className="h-3.5 w-3.5" />
        Trending searches
      </div>
      <div className="flex flex-wrap gap-2">
        {popularTerms.map((term) => (
          <Link
            key={term}
            to={`/search?q=${encodeURIComponent(term)}`}
            className="inline-flex items-center rounded-full border border-header-border bg-white px-4 py-2 text-[13px] font-semibold text-foreground transition-colors hover:bg-sage-soft/60"
          >
            {term}
          </Link>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh w-full bg-background">
      <Header />
      <main>
        <section className="w-full bg-background">
          <div className="mx-auto w-full max-w-[1450px] px-3 pt-6 sm:px-4 sm:pt-8 md:px-6 md:pt-12">
            <h1 className="mb-4 text-[24px] font-bold tracking-tight text-foreground sm:text-[28px] md:text-[34px]">
              {trimmed ? `Results for “${trimmed}”` : "Search the shop"}
            </h1>
            {trimmed && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <p className="text-[13px] text-foreground/65">
                  <strong className="text-foreground">{total}</strong>{" "}
                  {total === 1 ? "result" : "results"}
                </p>
                {total > 1 && (
                  <div className="relative">
                    <select
                      value={sort}
                      onChange={(e) => setSort(e.target.value as any)}
                      aria-label="Sort results"
                      className={cn(
                        "appearance-none rounded-full border border-header-border bg-white pl-3.5 pr-9 py-1.5 text-[12px] font-semibold text-foreground shadow-sm transition-all hover:border-sage/40 focus:outline-none focus:ring-2 focus:ring-sage/20"
                      )}
                    >
                      {SORT_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <ArrowUpDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-foreground/40" />
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        <section className="w-full bg-background">
          <div className="mx-auto w-full max-w-[1450px] px-3 py-6 sm:px-4 sm:py-8 md:px-6 md:py-10">
            {!trimmed ? (
              <div className="flex flex-col gap-10">
                {trendingBlock}
                <SuggestedCategories />
                <div>
                  <h2 className="mb-5 text-[20px] font-bold tracking-tight text-foreground sm:text-[22px] md:text-[26px]">
                    Popular right now
                  </h2>
                  <ProductGrid products={popular} />
                </div>
              </div>
            ) : products.length === 0 ? (
              <div className="flex flex-col gap-8">
                {suggestion && (
                  <div className="rounded-2xl border border-sage/20 bg-sage-soft/40 px-5 py-4">
                    <p className="text-[14px] text-foreground/80">
                      Did you mean{" "}
                      <Link
                        to={`/search?q=${encodeURIComponent(suggestion)}`}
                        className="font-bold text-sage underline underline-offset-2 transition-colors hover:text-party-green"
                      >
                        {suggestion}
                      </Link>
                      ?
                    </p>
                  </div>
                )}
                {pagesBlock}
                <EmptyState
                  emoji="🔍"
                  title="No results found"
                  description={`We couldn't find any products matching "${trimmed}". Try a different search or browse a category below.`}
                  ctaLabel="Browse all products"
                  ctaHref="/shop"
                />
                {trendingBlock}
                <SuggestedCategories heading="Try one of these" />
                <div>
                  <h2 className="mb-5 text-[20px] font-bold tracking-tight text-foreground sm:text-[22px] md:text-[26px]">
                    You might like
                  </h2>
                  <ProductGrid products={popular} />
                </div>
              </div>
            ) : (
              <>
                {suggestion && suggestion.toLowerCase() !== trimmed.toLowerCase() && (
                  <div className="mb-6 rounded-2xl border border-sage/20 bg-sage-soft/40 px-5 py-4">
                    <p className="text-[14px] text-foreground/80">
                      Did you mean{" "}
                      <Link
                        to={`/search?q=${encodeURIComponent(suggestion)}`}
                        className="font-bold text-sage underline underline-offset-2 transition-colors hover:text-party-green"
                      >
                        {suggestion}
                      </Link>
                      ?
                    </p>
                  </div>
                )}
                {pagesBlock && <div className="mb-6">{pagesBlock}</div>}
                <ProductGrid products={products} />
              </>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Search;
