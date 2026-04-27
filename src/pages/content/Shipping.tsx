import SiteLayout from "@/components/layout/SiteLayout";
import PageHero from "@/components/layout/PageHero";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
const Shipping = () => {
  useDocumentMeta({ title: "Shipping | Party Planet" });
  return (
    <SiteLayout>
      <PageHero eyebrow="Information" title="Shipping" breadcrumbs={[{ label: "Home", to: "/" }, { label: "Shipping" }]} />
      <div className="prose max-w-3xl text-[14px] text-foreground/80 leading-relaxed space-y-4">
        <p>Placeholder content for the Shipping page. Replace with finalized copy.</p>
      </div>
    </SiteLayout>
  );
};
export default Shipping;
