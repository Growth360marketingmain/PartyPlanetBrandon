import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SearchInput from "@/components/search/SearchInput";
import SuggestedCategories from "@/components/search/SuggestedCategories";
import ProductGrid from "@/components/shop/ProductGrid";
import EmptyState from "@/components/shop/EmptyState";
import { useProducts } from "@/lib/woo";

const Search = () => {
  const [params, setParams] = useSearchParams();
  const initialQ = params.get("q") ?? "";
  const [query, setQuery] = useState(initialQ);

  // Debounce URL sync
  useEffect(() => {
    const t = setTimeout(() => {
      const next = new URLSearchParams();
      if (query.trim()) next.set("q", query.trim());
      setParams(next, { replace: true });
    }, 200);
    return () => clearTimeout(t);
  }, [query, setParams]);

  const trimmed = query.trim();
  const { products, total } = useProducts({ search: trimmed, perPage: 48 });
  const popular = useProducts({ sort: "rating", perPage: 8 }).products;

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-background">
      <Header />
      <main>
        <section className="w-full bg-background">
          <div className="mx-auto w-full max-w-[1450px] px-3 sm:px-4 md:px-6 pt-6 sm:pt-8 md:pt-12">
            <h1 className="mb-4 text-[24px] sm:text-[28px] md:text-[34px] font-bold tracking-tight text-foreground">
              {trimmed ? `Results for “${trimmed}”` : "Search the shop"}
            </h1>
            <SearchInput value={query} onChange={setQuery} autoFocus />
            {trimmed && (
              <p className="mt-3 text-[13px] text-foreground/65">
                <strong className="text-foreground">{total}</strong>{" "}
                {total === 1 ? "result" : "results"}
              </p>
            )}
          </div>
        </section>

        <section className="w-full bg-background">
          <div className="mx-auto w-full max-w-[1450px] px-3 sm:px-4 md:px-6 py-6 sm:py-8 md:py-10">
            {!trimmed ? (
              <div className="flex flex-col gap-10">
                <SuggestedCategories />
                <div>
                  <h2 className="mb-5 text-[20px] sm:text-[22px] md:text-[26px] font-bold tracking-tight text-foreground">
                    Popular right now
                  </h2>
                  <ProductGrid products={popular} />
                </div>
              </div>
            ) : products.length === 0 ? (
              <div className="flex flex-col gap-8">
                <EmptyState
                  emoji="🔍"
                  title="No results found"
                  description={`We couldn't find any products matching "${trimmed}". Try a different search or browse a category below.`}
                  ctaLabel="Browse all products"
                  ctaHref="/shop"
                />
                <SuggestedCategories heading="Try one of these" />
                <div>
                  <h2 className="mb-5 text-[20px] sm:text-[22px] md:text-[26px] font-bold tracking-tight text-foreground">
                    You might like
                  </h2>
                  <ProductGrid products={popular} />
                </div>
              </div>
            ) : (
              <ProductGrid products={products} />
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Search;