import SiteLayout from "@/components/layout/SiteLayout";
import PageHero from "@/components/layout/PageHero";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
const Privacy = () => {
  useDocumentMeta({ title: "Privacy | Party Planet" });
  return (
    <SiteLayout>
      <PageHero eyebrow="Information" title="Privacy" breadcrumbs={[{ label: "Home", to: "/" }, { label: "Privacy" }]} />
      <div className="prose max-w-3xl text-[14px] text-foreground/80 leading-relaxed space-y-4">
        <p>Placeholder content for the Privacy page. Replace with finalized copy.</p>
      </div>
    </SiteLayout>
  );
};
export default Privacy;
