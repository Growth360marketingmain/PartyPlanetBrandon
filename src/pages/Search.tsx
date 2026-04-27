import { Link, useSearchParams } from "react-router-dom";
import { Search as SearchIcon } from "lucide-react";
import SiteLayout from "@/components/layout/SiteLayout";
import PageHero from "@/components/layout/PageHero";
import EmptyState from "@/components/layout/EmptyState";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";

const SearchPage = () => {
  const [params] = useSearchParams();
  const q = params.get("q") ?? "";
  useDocumentMeta({
    title: q ? `"${q}" — Search results | Party Planet` : "Search | Party Planet",
    description: "Search costumes, balloons, decorations and party supplies across our entire catalog.",
  });
  return (
    <SiteLayout>
      <PageHero
        eyebrow="Search"
        title={q ? `Results for "${q}"` : "Search the catalog"}
        description="Predictive search, faceted filters and zero-result recovery are coming online with Phase 4."
        breadcrumbs={[{ label: "Home", to: "/" }, { label: "Search" }]}
      />
      <EmptyState
        icon={<SearchIcon className="h-5 w-5" />}
        title="Search results land here"
        description="Once WooCommerce is wired up, this page will show real-time, faceted results across all 13,000 products."
        actions={<Link to="/" className="text-[13px] underline text-foreground hover:text-sage">Return home</Link>}
      />
    </SiteLayout>
  );
};

export default SearchPage;
