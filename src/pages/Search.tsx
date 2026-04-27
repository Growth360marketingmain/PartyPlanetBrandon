import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search as SearchIcon } from "lucide-react";
import SiteLayout from "@/components/layout/SiteLayout";
import PageHero from "@/components/layout/PageHero";
import EmptyState from "@/components/layout/EmptyState";
import InstantSearch from "@/components/InstantSearch";
import CategoryFilterSidebar from "@/components/CategoryFilterSidebar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  applyFilters,
  collectAvailableTags,
  computePriceBounds,
  emptyFilters,
  filtersFromParams,
  filtersToParams,
  searchProducts,
  SORT_OPTIONS,
  sortProducts,
  type FilterState,
  type SortKey,
} from "@/lib/mockProducts";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";

const collectBrands = (products: ReturnType<typeof searchProducts>) => {
  const set = new Set<string>();
  products.forEach((p) => set.add(p.brand));
  return [...set].sort();
};

const SearchPage = () => {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";

  const initial = useMemo(() => filtersFromParams(params), [q]); // re-seed when q changes
  const [filters, setFilters] = useState<FilterState>(initial.filters);
  const [sort, setSort] = useState<SortKey>(initial.sort);

  useEffect(() => {
    const seeded = filtersFromParams(new URLSearchParams(window.location.search));
    setFilters(seeded.filters);
    setSort(seeded.sort);
  }, [q]);

  // Push filter/sort back to URL without dropping ?q.
  useEffect(() => {
    const next = filtersToParams(filters, sort, params);
    next.set("q", q);
    setParams(next, { replace: true });
  }, [filters, sort]); // eslint-disable-line react-hooks/exhaustive-deps

  useDocumentMeta({
    title: q ? `"${q}" — Search results | Party Planet` : "Search | Party Planet",
    description: "Search costumes, balloons, decorations and party supplies across our entire catalog.",
  });

  const allResults = useMemo(() => (q ? searchProducts(q, 200) : []), [q]);
  const available = useMemo(() => {
    const tags = collectAvailableTags(allResults);
    return { ...tags, brand: collectBrands(allResults) };
  }, [allResults]);
  const priceBounds = useMemo(() => computePriceBounds(allResults), [allResults]);
  const visible = useMemo(
    () => sortProducts(applyFilters(allResults, filters), sort),
    [allResults, filters, sort],
  );

  const cloneFilters = (prev: FilterState): FilterState => ({
    gender: new Set(prev.gender),
    size: new Set(prev.size),
    season: new Set(prev.season),
    brand: new Set(prev.brand),
    rating: prev.rating,
    priceMin: prev.priceMin,
    priceMax: prev.priceMax,
    onSale: prev.onSale,
    bestseller: prev.bestseller,
    newOnly: prev.newOnly,
  });

  const sidebar = (
    <CategoryFilterSidebar
      filters={filters}
      available={available}
      priceBounds={priceBounds}
      onToggleTag={(g, v) =>
        setFilters((prev) => {
          const next = cloneFilters(prev);
          if (next[g].has(v)) next[g].delete(v); else next[g].add(v);
          return next;
        })
      }
      onSetRating={(rating) => setFilters((prev) => ({ ...cloneFilters(prev), rating }))}
      onSetPrice={(priceMin, priceMax) => setFilters((prev) => ({ ...cloneFilters(prev), priceMin, priceMax }))}
      onToggleFlag={(flag) => setFilters((prev) => ({ ...cloneFilters(prev), [flag]: !prev[flag] }))}
      onClear={() => setFilters(emptyFilters())}
      totalCount={allResults.length}
      visibleCount={visible.length}
    />
  );

  return (
    <SiteLayout>
      <PageHero
        eyebrow="Search"
        title={q ? `Results for "${q}"` : "Search the catalog"}
        description="Find products across our entire range — refine with facets and sort to dial in the perfect match."
        breadcrumbs={[{ label: "Home", to: "/" }, { label: "Search" }]}
      />

      <div className="mx-auto w-full max-w-3xl px-4 -mt-4 md:-mt-6">
        <InstantSearch initialQuery={q} />
      </div>

      <div className="mx-auto w-full max-w-[1450px] px-4 md:px-6 mt-8">
        {!q ? (
          <EmptyState
            icon={<SearchIcon className="h-5 w-5" />}
            title="Start typing to search"
            description="Find costumes, balloons, themes and party supplies across our entire catalog."
            actions={<Link to="/" className="text-[13px] underline text-foreground hover:text-sage">Return home</Link>}
          />
        ) : allResults.length === 0 ? (
          <EmptyState
            icon={<SearchIcon className="h-5 w-5" />}
            title={`No results for "${q}"`}
            description="Try a different keyword, check spelling, or explore popular categories."
            actions={
              <div className="flex flex-wrap gap-2 justify-center">
                <Link to="/category/costumes" className="rounded-full border border-header-border bg-card px-4 py-2 text-sm hover:border-sage">Costumes</Link>
                <Link to="/category/balloons" className="rounded-full border border-header-border bg-card px-4 py-2 text-sm hover:border-sage">Balloons</Link>
                <Link to="/category/birthdays" className="rounded-full border border-header-border bg-card px-4 py-2 text-sm hover:border-sage">Birthdays</Link>
              </div>
            }
          />
        ) : (
          <div className="grid gap-6 items-start md:grid-cols-[260px_1fr]">
            <div className="hidden md:block sticky top-4">{sidebar}</div>
            <div>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-header-muted">
                  {visible.length} {visible.length === 1 ? "result" : "results"} for <span className="font-semibold text-foreground">"{q}"</span>
                </p>
                <div className="flex items-center gap-2">
                  <label htmlFor="search-sort" className="text-xs font-medium text-header-muted">Sort by</label>
                  <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
                    <SelectTrigger id="search-sort" className="h-9 w-[180px] rounded-full border-header-border bg-card text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SORT_OPTIONS.map((o) => (
                        <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
                {visible.map((p) => {
                  const onSale = p.compareAtPrice && p.compareAtPrice > p.price;
                  const href = p.slug ? `/product/${p.slug}` : "#";
                  return (
                    <li key={p.id}>
                      <Link
                        to={href}
                        className="group block rounded-2xl border border-header-border bg-card overflow-hidden hover:border-sage hover:shadow-md transition-all"
                      >
                        <div className="relative aspect-square bg-sage-soft/30 flex items-center justify-center overflow-hidden">
                          <img src={p.image} alt={p.name} className="h-3/4 w-3/4 object-contain group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                          {onSale && (
                            <span className="absolute left-2 top-2 rounded-full bg-badge-red px-2 py-0.5 text-[10px] font-bold text-white">SALE</span>
                          )}
                        </div>
                        <div className="p-3">
                          <p className="text-[11px] uppercase tracking-wide text-header-muted">{p.brand}</p>
                          <h3 className="mt-0.5 text-sm font-semibold text-foreground line-clamp-2 group-hover:text-sage">{p.name}</h3>
                          <div className="mt-1 flex items-center gap-1 text-[11px] text-header-muted">
                            <span className="text-amber-500">★</span>
                            <span className="font-medium text-foreground">{p.rating.toFixed(1)}</span>
                            <span>({p.reviewCount})</span>
                          </div>
                          <p className="mt-1 text-sm text-header-muted">{p.priceRange}</p>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        )}
      </div>
    </SiteLayout>
  );
};

export default SearchPage;
