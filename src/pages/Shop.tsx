import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/shop/Breadcrumbs";
import ProductGrid from "@/components/shop/ProductGrid";
import EmptyState from "@/components/shop/EmptyState";
import CategoryCardsRail from "@/components/shop/CategoryCardsRail";
import FilterSidebar, { type FiltersState } from "@/components/shop/filters/FilterSidebar";
import FilterDrawer from "@/components/shop/filters/FilterDrawer";
import SortDropdown, { type SortValue } from "@/components/shop/filters/SortDropdown";
import ActiveFilterChips from "@/components/shop/filters/ActiveFilterChips";
import { useCategories, useProducts } from "@/lib/woo";

const Shop = () => {
  const [params, setParams] = useSearchParams();
  const categories = useCategories();

  const [filters, setFilters] = useState<FiltersState>(() => ({
    category: params.get("category") ?? undefined,
    onSaleOnly: params.get("sale") === "1",
    minPrice: params.get("min") ? Number(params.get("min")) : undefined,
    maxPrice: params.get("max") ? Number(params.get("max")) : undefined,
  }));
  const [sort, setSort] = useState<SortValue>((params.get("sort") as SortValue) || "featured");

  // Sync URL <-> state for shareable links.
  useEffect(() => {
    const next = new URLSearchParams();
    if (filters.category) next.set("category", filters.category);
    if (filters.onSaleOnly) next.set("sale", "1");
    if (filters.minPrice != null) next.set("min", String(filters.minPrice));
    if (filters.maxPrice != null) next.set("max", String(filters.maxPrice));
    if (sort !== "featured") next.set("sort", sort);
    setParams(next, { replace: true });
  }, [filters, sort, setParams]);

  const { products, total } = useProducts({ ...filters, sort, perPage: 24 });
  const activeCategory = useMemo(
    () => categories.find((c) => c.slug === filters.category),
    [categories, filters.category],
  );

  const reset = () => {
    setFilters({});
    setSort("featured");
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-background">
      <Header />
      <main>
        {/* Page hero / breadcrumbs */}
        <section className="premium-grain w-full border-b border-header-border/60 bg-gradient-to-b from-[hsl(45,42%,98%)] to-background">
          <div className="mx-auto w-full max-w-[1450px] px-3 sm:px-4 md:px-6 pt-6 sm:pt-9 md:pt-12 pb-5 sm:pb-7">
            <Breadcrumbs
              items={[
                { label: "Home", href: "/" },
                { label: "Shop", href: "/shop" },
                ...(activeCategory ? [{ label: activeCategory.label }] : []),
              ]}
            />
            <div className="mt-4 flex flex-col gap-2">
              <span className="eyebrow text-sage">
                {activeCategory ? "Collection" : "The Shop"}
              </span>
              <h1 className="font-display text-[34px] sm:text-[42px] md:text-[52px] font-medium leading-[1.05] tracking-tight text-foreground">
                {activeCategory ? activeCategory.label : "Shop all products"}
              </h1>
              <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-foreground/65">
                Hand-picked party essentials, shipped fast. Filter by category, price, and offers to find exactly what you need for the moment.
              </p>
            </div>
            <div className="mt-7">
              <CategoryCardsRail activeSlug={filters.category} />
            </div>
          </div>
        </section>

        <section className="w-full bg-background">
          <div className="mx-auto w-full max-w-[1450px] px-3 sm:px-4 md:px-6 pt-8 md:pt-10 pb-14 md:pb-20">
            <div className="grid gap-6 lg:grid-cols-[260px_1fr] lg:gap-8">
              {/* Desktop sidebar */}
              <aside className="hidden lg:block">
                <div className="sticky top-28">
                  <div className="rounded-[14px] bg-card p-5 ring-1 ring-header-border/80 shadow-soft">
                    <FilterSidebar value={filters} onChange={setFilters} onReset={reset} />
                  </div>
                </div>
              </aside>

              {/* Main column */}
              <div className="min-w-0">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-[12px] bg-card px-4 py-3 ring-1 ring-header-border/80 shadow-soft">
                  <div className="flex items-center gap-3">
                    <FilterDrawer
                      value={filters}
                      onChange={setFilters}
                      onReset={reset}
                      resultCount={total}
                    />
                    <p className="text-[13px] text-foreground/65">
                      Showing{" "}
                      <strong className="font-semibold text-foreground tabular-nums">{total}</strong>{" "}
                      {total === 1 ? "product" : "products"}
                    </p>
                  </div>
                  <SortDropdown value={sort} onChange={setSort} />
                </div>

                <div className="mb-4">
                  <ActiveFilterChips value={filters} onChange={setFilters} />
                </div>

                {products.length === 0 ? (
                  <EmptyState
                    title="No products match your filters"
                    description="Try clearing a filter or browse all products."
                    ctaLabel="Reset filters"
                    ctaHref="/shop"
                  />
                ) : (
                  <ProductGrid products={products} />
                )}
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Shop;