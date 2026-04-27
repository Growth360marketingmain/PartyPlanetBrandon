import { Link } from "react-router-dom";
import SiteLayout from "@/components/layout/SiteLayout";
import PageHero from "@/components/layout/PageHero";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";

const BRANDS = ["Party Planet", "Rubie's", "Disguise", "Anagram", "Qualatex", "California Costumes", "Smiffys", "InCharacter"];

const Brands = () => {
  useDocumentMeta({ title: "Shop by Brand | Party Planet", description: "Browse our brand directory." });
  return (
    <SiteLayout>
      <PageHero eyebrow="Directory" title="Shop by brand" breadcrumbs={[{ label: "Home", to: "/" }, { label: "Brands" }]} />
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {BRANDS.map((b) => (
          <Link key={b} to={`/brand/${b.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
            className="aspect-[4/3] rounded-xl border border-border bg-card flex items-center justify-center text-[14px] font-semibold hover:border-foreground transition-colors">
            {b}
          </Link>
        ))}
      </div>
    </SiteLayout>
  );
};
export default Brands;
