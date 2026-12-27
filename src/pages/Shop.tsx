import { Button } from "@/components/ui/button";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useLocation, useSearchParams } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { categorySeoFor } from "@/config/category-seo";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import MobileAnnouncementBar from "@/components/mobile/MobileAnnouncementBar";
import MobileDepartmentChips from "@/components/mobile/MobileDepartmentChips";
import Breadcrumbs from "@/components/shop/Breadcrumbs";
import NumberedPagination from "@/components/shop/NumberedPagination";
import EmptyState from "@/components/shop/EmptyState";
import DynamicFilterSidebar, {
  type DynamicFiltersState,
} from "@/components/shop/filters/DynamicFilterSidebar";
import ShopSidebar from "@/components/shop/ShopSidebar";
import FilterDrawer from "@/components/shop/filters/FilterDrawer";
import { type SortValue } from "@/components/shop/filters/SortDropdown";
import QuickFilterBar from "@/components/shop/filters/QuickFilterBar";
import ActiveFilterChips from "@/components/shop/filters/ActiveFilterChips";
import { useDbProducts, dbRowToProduct } from "@/lib/woo/useDbProducts";
import { useCategoryFacets } from "@/lib/woo/useCategoryFacets";
import { EDITORIAL_TO_WOO, type EditorialSlug } from "@/config/categoryRouting";
import { allowedFacetKeys, allowedFacetValues, deniedFacetValues } from "@/config/categoryFilterRules";
import {
  collectRawMaps,
  expandWithMaps,
  HALLOWEEN_COLOR_PRIORITY,
  HALLOWEEN_TYPE_PRIORITY,
} from "@/lib/shop/facet-normalize";
import { rewriteCategoryPath } from "@/config/categoryRedirects";
import { categoryHref, type Category } from "@/config/catalog";
import { useHydratedCatalog, findChainIn, findChainToSlug } from "@/lib/woo/useWooCategories";
import { shopPageMetaFor } from "@/lib/shop/category-config";
import { prepareFacets } from "@/lib/shop/facet-display";
import TopCategoryGrid, { type TopCategoryItem } from "@/components/shop/TopCategoryGrid";
import ShopToolbar, {
  type PerPage,
  type ViewMode,
  PER_PAGE_OPTIONS,
} from "@/components/shop/ShopToolbar";
import ShopProductCard from "@/components/shop/ShopProductCard";
import TrustStrip from "@/components/shop/TrustStrip";
import HeliumNotIncludedBanner from "@/components/shop/HeliumNotIncludedBanner";
import CostumeSizeGuide from "@/components/shop/pdp/CostumeSizeGuide";
import { guessSizeGroup } from "@/lib/costume-sizing";

const VIEW_STORAGE_KEY = "pp-shop-view";

const sortMap: Record<SortValue, NonNullable<Parameters<typeof useDbProducts>[0]["sort"]>> = {
  featured: "featured",
  "best-sellers": "best_sellers",
  newest: "newest",
  "price-asc": "price_asc",
  "price-desc": "price_desc",
  "name-asc": "name_asc",
  "name-desc": "name_desc",
  "in-stock": "in_stock",
  "on-sale": "on_sale",
  updated: "updated",
  rating: "popular",
};

const Shop = () => {
  const { pathname } = useLocation();
  const [params, setParams] = useSearchParams();

  // Parse /shop/:a/:b/:c -> ["a","b","c"]
  const activePath = useMemo(
    () => pathname.replace(/^\/shop\/?/, "").split("/").filter(Boolean),
    [pathname],
  );
  const isRoot = activePath.length === 0;
  const isCostumeCategory = activePath.some((s) => /costume|dress-up|cosplay/i.test(s));
  const costumeSizeGroup = guessSizeGroup({ categorySlugs: activePath });
  const rewritten = useMemo(() => rewriteCategoryPath(activePath), [activePath]);

  const { catalog: liveCatalog, loading: catalogLoading } = useHydratedCatalog();
  const chain = useMemo(() => findChainIn(liveCatalog, activePath), [liveCatalog, activePath]);
  const activeLeaf: Category | undefined = chain[chain.length - 1];

  // Canonicalize short URLs (e.g. `/shop/bouquets` → `/shop/balloons/bouquets`).
  // If the chain lookup didn't fully resolve, try to locate the leaf slug
  // anywhere in the live catalog and redirect to its full ancestor path.
  const canonicalPath = useMemo(() => {
    // Wait for the live Woo taxonomy before canonicalizing. Using the
    // static CATALOG fallback here (e.g. mapping `/shop/kids-costumes` →
    // `/shop/costumes/kids-costumes`) can race with the query-sync effect
    // below and cause a Navigate loop that leaves the page blank when
    // Woo's own taxonomy doesn't nest the slug the same way.
    if (catalogLoading) return null;
    if (chain.length === activePath.length) return null;
    if (activePath.length !== 1) return null;
    const full = findChainToSlug(liveCatalog, activePath[0]);
    if (!full.length) return null;
    const target = full.map((c) => c.slug);
    if (target.length <= 1) return null;
    if (target.join("/") === activePath.join("/")) return null;
    return target;
  }, [catalogLoading, chain.length, activePath, liveCatalog]);

  const topSlug = activePath[0];
  const leafSlug = activePath[activePath.length - 1];
  const isLeafQuery = activePath.length >= 2;
  const editorialSlug: EditorialSlug | undefined =
    !isLeafQuery && topSlug && topSlug in EDITORIAL_TO_WOO
      ? (topSlug as EditorialSlug)
      : undefined;
  const isSaleHub = topSlug === "sale";
  const isLiveTopHub = !isLeafQuery && !!topSlug && !isSaleHub && !editorialSlug;
  const isBouquetsLeaf = leafSlug === "bouquets";

  const [sort, setSort] = useState<SortValue>(
    (params.get("sort") as SortValue) || "featured",
  );
  const [perPage, setPerPage] = useState<PerPage>(() => {
    const n = Number(params.get("per_page") || 16);
    return (PER_PAGE_OPTIONS as readonly number[]).includes(n) ? (n as PerPage) : 16;
  });
  const [page, setPage] = useState(() =>
    Math.max(1, parseInt(params.get("page") || "1", 10)),
  );
  const [view, setView] = useState<ViewMode>(() => {
    const fromUrl = params.get("view");
    if (fromUrl === "list" || fromUrl === "grid") return fromUrl;
    if (typeof window !== "undefined") {
      const stored = window.localStorage.getItem(VIEW_STORAGE_KEY);
      if (stored === "list" || stored === "grid") return stored;
    }
    return "grid";
  });
  const [filters, setFilters] = useState<DynamicFiltersState>(() => {
    const facets: Record<string, string[]> = {};
    for (const [k, v] of params.entries()) {
      if (k.startsWith("f_") && v) facets[k.slice(2)] = v.split(",").filter(Boolean);
    }
    return {
      onSaleOnly: params.get("sale") === "1",
      inStockOnly: params.get("stock") === "1",
      minPrice: params.get("min") ? Number(params.get("min")) : undefined,
      maxPrice: params.get("max") ? Number(params.get("max")) : undefined,
      facets,
    };
  });

  // Reset transient state when the category path changes.
  const isFirstPathRender = useRef(true);
  useEffect(() => {
    if (isFirstPathRender.current) {
      isFirstPathRender.current = false;
      return;
    }
    setFilters({ facets: {} });
    setSort("featured");
    setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // Reset to page 1 when filters/sort/perPage change.
  const isFirstResetRender = useRef(true);
  useEffect(() => {
    if (isFirstResetRender.current) { isFirstResetRender.current = false; return; }
    setPage(1);
  }, [filters, sort, perPage]);

  // Persist view choice.
  useEffect(() => {
    try {
      window.localStorage.setItem(VIEW_STORAGE_KEY, view);
    } catch {}
  }, [view]);

  // Sync state -> URL.
  useEffect(() => {
    const next = new URLSearchParams();
    if (sort !== "featured") next.set("sort", sort);
    if (perPage !== 16) next.set("per_page", String(perPage));
    if (view !== "grid") next.set("view", view);
    if (page > 1) next.set("page", String(page));
    if (filters.onSaleOnly) next.set("sale", "1");
    if (filters.inStockOnly) next.set("stock", "1");
    if (filters.minPrice != null) next.set("min", String(filters.minPrice));
    if (filters.maxPrice != null) next.set("max", String(filters.maxPrice));
    for (const [k, vals] of Object.entries(filters.facets)) {
      if (vals.length) next.set(`f_${k}`, vals.join(","));
    }
    // Skip when the resulting query string is identical to what's already
    // in the URL — writing the same string still calls history.replaceState
    // with a stale-captured pathname and can undo an in-flight <Navigate>.
    const nextStr = next.toString();
    const currentStr =
      typeof window !== "undefined"
        ? window.location.search.replace(/^\?/, "")
        : "";
    if (nextStr === currentStr) return;
    setParams(next, { replace: true });
  }, [sort, perPage, view, page, filters, setParams]);

  const queryCategory = isSaleHub
    ? undefined
    : isLeafQuery
      ? leafSlug
      : isLiveTopHub
        ? topSlug
        : undefined;
  const queryCategories = isSaleHub
    ? undefined
    : editorialSlug
      ? EDITORIAL_TO_WOO[editorialSlug]
      : undefined;

  // Shoppers pick merged options ("Costumes" covers Costume + Costumes); the
  // backend still filters on the underlying catalog values, so expand first.
  const [rawMaps, setRawMaps] = useState<Record<string, Record<string, string[]>>>({});
  const queryFacets = useMemo(
    () => expandWithMaps(rawMaps, filters.facets),
    [rawMaps, filters.facets],
  );

  const { rows, total, loading, error: listError, reload: reloadList } = useDbProducts({
    category: queryCategory,
    categories: queryCategories,
    includeChildren: isLeafQuery || !!editorialSlug || isLiveTopHub,
    onSale: isSaleHub ? true : filters.onSaleOnly,
    sort: sortMap[sort] ?? "featured",
    // Bouquets need a global custom sort (Table → Floor → #1…#N) that only
    // makes sense across the entire result set. Fetch all rows and paginate
    // client-side so the order stays consistent between pages.
    page: isBouquetsLeaf && sort === "featured" ? 1 : page,
    perPage: isBouquetsLeaf && sort === "featured" ? 200 : perPage,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
    inStockOnly: filters.inStockOnly,
    facets: queryFacets,
  });

  // Size facet emphasis (from facet OR route like /balloons/latex/5-inch).
  const slugToSize = (slug?: string): string | undefined => {
    if (!slug) return undefined;
    const m = slug.match(/^(\d+)-inch$/i);
    return m ? `${m[1]} inch` : undefined;
  };
  const activeSizeFilter = filters.facets?.size_norm?.[0] ?? slugToSize(leafSlug);
  const products = useMemo(
    () =>
      rows.map((r) => {
        const matched =
          activeSizeFilter && Array.isArray(r.size_norm) && r.size_norm.includes(activeSizeFilter)
            ? activeSizeFilter
            : undefined;
        return dbRowToProduct(r, { matchedSize: matched });
      }),
    [rows, activeSizeFilter],
  );

  // Bouquets custom display order: Table → Floor → #1, #2, …
  const orderedProducts = useMemo(() => {
    // Defensive dedupe by id + slug so a bad category assignment or
    // include_children roll-up can't surface the same product twice.
    const dedupe = (list: typeof products) => {
      const seen = new Set<string>();
      const out: typeof products = [];
      for (const p of list) {
        const key = `${p.id}|${p.slug}`;
        if (seen.has(key)) continue;
        seen.add(key);
        out.push(p);
      }
      return out;
    };
    if (!isBouquetsLeaf || sort !== "featured") return dedupe(products);
    const rank = (name: string): number => {
      const n = name.trim().toLowerCase();
      if (n.startsWith("table ")) return -2_000_000;
      if (n.startsWith("floor ")) return -1_000_000;
      const m = n.match(/^#\s*(\d+)/);
      if (m) return parseInt(m[1], 10);
      return Number.MAX_SAFE_INTEGER;
    };
    return dedupe([...products]).sort((a, b) => {
      const ra = rank(a.name), rb = rank(b.name);
      return ra !== rb ? ra - rb : a.name.localeCompare(b.name);
    });
  }, [products, isBouquetsLeaf, sort]);

  // When we fetched the full bouquets list in one shot, slice the ordered
  // array to the active page window so pagination and rendering stay in sync.
  const pagedProducts = useMemo(() => {
    if (!(isBouquetsLeaf && sort === "featured")) return orderedProducts;
    const start = (page - 1) * perPage;
    return orderedProducts.slice(start, start + perPage);
  }, [orderedProducts, isBouquetsLeaf, sort, page, perPage]);

  const { facets: facetConfig, loading: facetsLoading } = useCategoryFacets({
    category: queryCategory,
    editorial: editorialSlug,
    includeChildren: isLeafQuery || isLiveTopHub,
    selected: queryFacets,
    onSale: isSaleHub ? true : filters.onSaleOnly,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
    inStockOnly: filters.inStockOnly,
  });

  // Curated per-category allowlist when one exists; otherwise show whatever
  // filters the products in this list actually support.
  const allowed = useMemo(() => allowedFacetKeys(activePath), [activePath]);
  const isHalloween = useMemo(
    () => activePath.some((s) => /halloween/i.test(s)),
    [activePath],
  );
  const filteredFacetConfig = useMemo(
    () =>
      prepareFacets(facetConfig, {
        allowed,
        valueAllow: (key) => allowedFacetValues(activePath, key),
        valueDeny: (key) => deniedFacetValues(activePath, key),
        valuePriority: (key) => {
          if (!isHalloween) return null;
          if (key === "color_family") return HALLOWEEN_COLOR_PRIORITY;
          if (key === "product_type_norm") return HALLOWEEN_TYPE_PRIORITY;
          return null;
        },
      }),
    [facetConfig, allowed, activePath, isHalloween],
  );

  // Remember canonical -> raw value mappings so selections keep expanding even
  // after the facet payload is refetched with the selection applied.
  useEffect(() => {
    const next = collectRawMaps(filteredFacetConfig);
    if (Object.keys(next).length === 0) return;
    setRawMaps((prev) => {
      const merged = { ...prev };
      for (const [k, m] of Object.entries(next)) {
        merged[k] = { ...(prev[k] ?? {}), ...m };
      }
      return merged;
    });
  }, [filteredFacetConfig]);



  const reset = () => {
    setFilters({ facets: {} });
    setSort("featured");
    setPage(1);
  };

  const pageMeta = useMemo(() => shopPageMetaFor(activePath), [activePath]);

  // Subcategory items for the carousel on non-root pages.
  const subcategoryItems = useMemo<TopCategoryItem[]>(() => {
    if (isRoot) return [];
    const leaf = chain[chain.length - 1];
    const parent = chain[chain.length - 2];
    let baseChain: string[];
    let children: Category[] | undefined;
    if (leaf?.children?.length) {
      baseChain = activePath;
      children = leaf.children;
    } else if (parent?.children?.length) {
      baseChain = activePath.slice(0, -1);
      children = parent.children;
    } else {
      return [];
    }
    return children.map((c) => ({
      id: c.slug,
      name: c.name,
      slug: c.slug,
      href: categoryHref(...baseChain, c.slug),
    }));
  }, [isRoot, chain, activePath]);
  const title = pageMeta.title ?? (activeLeaf ? activeLeaf.name : "Shop all products");
  const categorySeo = isRoot ? null : categorySeoFor(activePath);
  const intro =
    activeLeaf?.hint ??
    pageMeta.description ??
    "Hand-picked party essentials, shipped fast. Filter by color, price, and offers to find exactly what you need.";

  const breadcrumbs = [
    { label: "Home", href: "/" },
    isRoot
      ? { label: "Shop" }
      : { label: "Shop", href: "/shop" },
    ...chain.map((node, i) => {
      const isLast = i === chain.length - 1;
      const href = categoryHref(...activePath.slice(0, i + 1));
      return isLast ? { label: node.name } : { label: node.name, href };
    }),
  ];

  if (rewritten) {
    const search = typeof window !== "undefined" ? window.location.search : "";
    return <Navigate to={`/shop/${rewritten.join("/")}${search}`} replace />;
  }

  if (canonicalPath) {
    const search = typeof window !== "undefined" ? window.location.search : "";
    return <Navigate to={`/shop/${canonicalPath.join("/")}${search}`} replace />;
  }

  return (
    <div className="min-h-dvh w-full bg-background">
      <SEO
        title={`${title} in Brandon, FL | Party Planet Brandon`}
        description={`${intro} Shop ${title.toLowerCase()} at Party Planet Brandon — in-store pickup in Brandon, FL, local bouquet delivery, and nationwide shipping.`.slice(
          0,
          300,
        )}
        path={isRoot ? "/shop" : `/shop/${activePath.join("/")}`}
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: title,
            description: intro,
            url: `https://partyplanetbrandon.com${isRoot ? "/shop" : `/shop/${activePath.join("/")}`}`,
            isPartOf: {
              "@type": "WebSite",
              name: "Party Planet Brandon",
              url: "https://partyplanetbrandon.com",
            },
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: products.length,
              itemListElement: products.slice(0, 24).map((p, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: p.name,
                url: `https://partyplanetbrandon.com/product/${p.slug}`,
              })),
            },
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: "https://partyplanetbrandon.com/" },
              ...(isRoot
                ? [{ "@type": "ListItem", position: 2, name: "Shop", item: "https://partyplanetbrandon.com/shop" }]
                : [
                    { "@type": "ListItem", position: 2, name: "Shop", item: "https://partyplanetbrandon.com/shop" },
                    ...chain.map((node, i) => ({
                      "@type": "ListItem",
                      position: 3 + i,
                      name: node.name,
                      item: `https://partyplanetbrandon.com/shop/${activePath.slice(0, i + 1).join("/")}`,
                    })),
                  ]),
            ],
          },
          ...(categorySeo
            ? [
                {
                  "@context": "https://schema.org",
                  "@type": "FAQPage",
                  mainEntity: categorySeo.faqs.map((f) => ({
                    "@type": "Question",
                    name: f.q,
                    acceptedAnswer: { "@type": "Answer", text: f.a },
                  })),
                },
              ]
            : []),
        ]}

      />
      <MobileAnnouncementBar />
      <Header />
      {activePath.some((s) => /latex/i.test(s)) && <HeliumNotIncludedBanner />}
      <main>
        {/* Header: breadcrumb + title + subcategories */}
        <section className="w-full bg-background">
          <div className="mx-auto w-full max-w-[1400px] px-4 pt-4 md:px-6 md:pt-6">
            <MobileDepartmentChips />
            <Breadcrumbs items={breadcrumbs} />
            <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h1 className="text-[24px] font-semibold leading-tight tracking-[-0.01em] text-foreground sm:text-[28px]">
                {title}
              </h1>
              <p className="text-[14px] text-muted-foreground tabular-nums">
                {loading || listError ? (
                  <span className="inline-block h-3 w-20 animate-pulse rounded bg-secondary align-middle" />
                ) : (
                  <>{total.toLocaleString()} {total === 1 ? "result" : "results"}</>
                )}
              </p>
            </div>
            {intro ? (
              <p className="mt-1.5 max-w-2xl text-[14px] leading-snug text-muted-foreground line-clamp-2">{intro}</p>
            ) : null}
            {isCostumeCategory && (
              <div className="mt-2 flex flex-wrap items-center gap-x-2 text-[13px] text-muted-foreground">
                <span>Costume sizes run different from everyday clothing.</span>
                <CostumeSizeGuide defaultGroup={costumeSizeGroup} />
              </div>
            )}
            {isRoot ? (
              <div className="mt-6">
                <TopCategoryGrid />
              </div>
            ) : subcategoryItems.length > 0 ? (
              <nav aria-label="Subcategories" className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
                {subcategoryItems.map((c) => (
                  <Link
                    key={c.id}
                    to={c.href}
                    className="inline-flex h-9 shrink-0 items-center rounded-full border border-border-subtle bg-background px-4 text-[13px] text-foreground transition-colors hover:border-foreground"
                  >
                    {c.name}
                  </Link>
                ))}
              </nav>
            ) : null}
          </div>
        </section>

        {/* Body: filters + product list */}
        <section className="w-full bg-background">
          <div className="mx-auto w-full max-w-[1400px] px-4 pb-14 pt-3 md:px-6 md:pb-20 md:pt-4">
            <div className="grid gap-6 lg:grid-cols-[264px_1fr] lg:gap-10">
              <ShopSidebar
                filters={filters}
                setFilters={setFilters}
                reset={reset}
                facets={filteredFacetConfig}
                facetsLoading={facetsLoading}
              />

              <div className="min-w-0">
                <ShopToolbar
                  total={total}
                  page={page}
                  perPage={perPage}
                  setPerPage={setPerPage}
                  view={view}
                  setView={setView}
                  sort={sort}
                  setSort={setSort}
                  loading={loading}
                  filterSlot={
                    <FilterDrawer
                      value={filters}
                      onChange={setFilters}
                      onReset={reset}
                      resultCount={total}
                      activePath={activePath}
                      facets={filteredFacetConfig}
                      loading={facetsLoading}
                    />
                  }
                />

                {/* Phones/tablets: one-tap filters + the applied ones, so the
                    full filter sheet is optional rather than required. */}
                <div className="lg:hidden">
                  <QuickFilterBar
                    value={filters}
                    onChange={setFilters}
                    facets={filteredFacetConfig}
                    className="mb-3"
                  />
                  <div className="mb-4">
                    <ActiveFilterChips
                      value={filters}
                      onChange={setFilters}
                      facets={filteredFacetConfig}
                    />
                  </div>
                </div>



                {loading && products.length === 0 ? (
                  <div
                    className={
                      view === "grid"
                        ? "grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-9 xl:grid-cols-4"
                        : "flex flex-col gap-4"
                    }
                  >
                    {Array.from({ length: perPage }).map((_, i) => (
                      <div
                        key={i}
                        className={
                          view === "grid"
                            ? "aspect-[4/5] animate-pulse rounded-lg bg-secondary"
                            : "h-40 animate-pulse rounded-lg bg-secondary"
                        }
                      />
                    ))}
                  </div>
                ) : products.length === 0 && listError ? (
                  <div role="alert" className="rounded-lg border border-border-subtle bg-card p-8 text-center">
                    <p className="font-semibold text-foreground">{listError === "Product shopping is available to US visitors." ? listError : "We couldn't load products right now."}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{listError === "Product shopping is available to US visitors." ? "You can still explore our store information and party guides." : "Please check your connection and try again."}</p>
                    {listError !== "Product shopping is available to US visitors." && <Button className="mt-4" onClick={reloadList}>Try again</Button>}
                  </div>
                ) : products.length === 0 ? (
                  <EmptyState
                    title="No products match your filters"
                    description="Try clearing a filter or two to see more results."
                    ctaLabel="Clear filters"
                    ctaHref="/shop"
                  />
                ) : view === "grid" ? (
                  <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-9 xl:grid-cols-4">
                    {pagedProducts.map((p, i) => (
                      <ShopProductCard key={p.id} product={p} priority={i < 4} />
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    {pagedProducts.map((p, i) => (
                      <ShopProductCard
                        key={p.id}
                        product={p}
                        variant="list"
                        priority={i < 2}
                      />
                    ))}
                  </div>
                )}

                <NumberedPagination
                  page={page}
                  pageSize={perPage}
                  total={total}
                  onChange={setPage}
                />
              </div>
            </div>
          </div>
        </section>

        <TrustStrip />
        {categorySeo ? (
          <section className="w-full border-t border-foreground/10 bg-background">
            <div className="mx-auto w-full max-w-[1400px] px-4 py-10 md:px-6">
              <div className="grid gap-8 md:grid-cols-2">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-foreground">
                    Shop {title} at Party Planet Brandon
                  </h2>
                  <p className="mt-3 text-[15px] leading-relaxed text-foreground/75">{categorySeo.intro}</p>
                  {categorySeo.tips?.length ? (
                    <ul className="mt-4 list-disc space-y-1 pl-5 text-[14px] text-foreground/70">
                      {categorySeo.tips.map((t) => <li key={t}>{t}</li>)}
                    </ul>
                  ) : null}
                </div>
                <div>
                  <h2 className="font-display text-2xl font-semibold text-foreground">Common questions</h2>
                  <Accordion type="single" collapsible className="mt-2">
                    {categorySeo.faqs.map((f, i) => (
                      <AccordionItem key={f.q} value={`faq-${i}`}>
                        <AccordionTrigger className="text-left text-[15px]">{f.q}</AccordionTrigger>
                        <AccordionContent className="text-[14px] leading-relaxed text-foreground/75">{f.a}</AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </div>
              </div>
            </div>
          </section>
        ) : null}
      </main>
      <Footer />
    </div>
  );
};

export default Shop;