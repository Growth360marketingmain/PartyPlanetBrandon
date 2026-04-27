import SiteLayout from "@/components/layout/SiteLayout";
import PageHero from "@/components/layout/PageHero";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
const CareGuide = () => {
  useDocumentMeta({ title: "CareGuide | Party Planet" });
  return (
    <SiteLayout>
      <PageHero eyebrow="Information" title="CareGuide" breadcrumbs={[{ label: "Home", to: "/" }, { label: "CareGuide" }]} />
      <div className="prose max-w-3xl text-[14px] text-foreground/80 leading-relaxed space-y-4">
        <p>Placeholder content for the CareGuide page. Replace with finalized copy.</p>
      </div>
    </SiteLayout>
  );
};
export default CareGuide;
