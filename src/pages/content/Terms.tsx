import SiteLayout from "@/components/layout/SiteLayout";
import PageHero from "@/components/layout/PageHero";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
const Terms = () => {
  useDocumentMeta({ title: "Terms | Party Planet" });
  return (
    <SiteLayout>
      <PageHero eyebrow="Information" title="Terms" breadcrumbs={[{ label: "Home", to: "/" }, { label: "Terms" }]} />
      <div className="prose max-w-3xl text-[14px] text-foreground/80 leading-relaxed space-y-4">
        <p>Placeholder content for the Terms page. Replace with finalized copy.</p>
      </div>
    </SiteLayout>
  );
};
export default Terms;
