import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search as SearchIcon } from "lucide-react";
import SiteLayout from "@/components/layout/SiteLayout";
import EmptyState from "@/components/layout/EmptyState";
import InstantSearch from "@/components/InstantSearch";
import PLPTemplate from "@/components/plp/PLPTemplate";
import EditorialHero from "@/components/sections/EditorialHero";
import TrustHighlights from "@/components/sections/TrustHighlights";
import RecentlyViewed from "@/components/product/RecentlyViewed";
import { searchProducts } from "@/lib/mockProducts";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";

const SearchPage = () => {
  const [params] = useSearchParams();
  const q = params.get("q") ?? "";

  useDocumentMeta({
    title: q ? `"${q}" — Search results | Party Planet` : "Search | Party Planet",
    description: "Search costumes, balloons, decorations and party supplies across our entire catalog.",
  });

  const allResults = useMemo(() => (q ? searchProducts(q, 500) : []), [q]);

  // No query → instant-search landing.
  if (!q) {
    return (
      <SiteLayout>
        <div className="mx-auto w-full max-w-3xl px-4 mt-10">
          <h1 className="text-3xl font-bold text-foreground tracking-tight">Search the catalog</h1>
          <p className="mt-2 text-foreground/65">
            Find costumes, balloons, themes and party supplies across our entire range.
          </p>
          <div className="mt-6">
            <InstantSearch />
          </div>
        </div>
        <div className="mx-auto w-full max-w-[1450px] px-4 md:px-6 mt-10">
          <EmptyState
            icon={<SearchIcon className="h-5 w-5" />}
            title="Start typing to search"
            description="Try costumes, balloons, themes, or birthday."
            actions={<Link to="/" className="text-[13px] underline text-foreground hover:text-sage">Return home</Link>}
          />
        </div>
      </SiteLayout>
    );
  }

  // No results state
  if (allResults.length === 0) {
    return (
      <SiteLayout>
        <div className="mx-auto w-full max-w-3xl px-4 mt-10">
          <InstantSearch initialQuery={q} />
        </div>
        <div className="mx-auto w-full max-w-[1450px] px-4 md:px-6 mt-10">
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
        </div>
      </SiteLayout>
    );
  }

  const hero = (
    <EditorialHero
      variant="minimal"
      eyebrow="Search results"
      title={`Results for "${q}"`}
      description={`${allResults.length} matches across our catalog. Refine with filters to dial in the perfect pick.`}
      breadcrumbs={[{ label: "Home", to: "/" }, { label: "Search" }]}
    />
  );

  return (
    <>
      <PLPTemplate
        hero={
          <>
            {hero}
            <div className="mt-4 mb-2">
              <InstantSearch initialQuery={q} />
            </div>
          </>
        }
        bottomSections={
          <>
            <TrustHighlights />
            <RecentlyViewed />
          </>
        }
        products={allResults}
        resetKey={q}
      />
    </>
  );
};

export default SearchPage;

/* eslint-disable */
const _Unused = () => (
    <SiteLayout>
    <></>
  </SiteLayout>
);
