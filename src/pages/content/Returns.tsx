import SiteLayout from "@/components/layout/SiteLayout";
import PageHero from "@/components/layout/PageHero";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
const Returns = () => {
  useDocumentMeta({ title: "Returns | Party Planet" });
  return (
    <SiteLayout>
      <PageHero eyebrow="Information" title="Returns" breadcrumbs={[{ label: "Home", to: "/" }, { label: "Returns" }]} />
      <div className="prose max-w-3xl text-[14px] text-foreground/80 leading-relaxed space-y-4">
        <p>Placeholder content for the Returns page. Replace with finalized copy.</p>
      </div>
    </SiteLayout>
  );
};
export default Returns;
