import { Link, useParams } from "react-router-dom";
import SiteLayout from "@/components/layout/SiteLayout";
import PageHero from "@/components/layout/PageHero";
import EmptyState from "@/components/layout/EmptyState";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";

const Brand = () => {
  const { slug = "" } = useParams();
  const name = slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  useDocumentMeta({ title: `${name} | Party Planet`, description: `Shop the full ${name} collection.` });
  return (
    <SiteLayout>
      <PageHero eyebrow="Brand" title={name}
        breadcrumbs={[{ label: "Home", to: "/" }, { label: "Brands", to: "/brands" }, { label: name }]} />
      <EmptyState title="Brand storefront coming online"
        description="Once WooCommerce is connected, products tagged with this brand appear here."
        actions={<Link to="/brands" className="text-[13px] underline">All brands</Link>} />
    </SiteLayout>
  );
};
export default Brand;
