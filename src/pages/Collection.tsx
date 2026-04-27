import { useParams } from "react-router-dom";
import SiteLayout from "@/components/layout/SiteLayout";
import PageHero from "@/components/layout/PageHero";
import EmptyState from "@/components/layout/EmptyState";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";

const Collection = () => {
  const { slug = "featured" } = useParams();
  const title = slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  useDocumentMeta({ title: `${title} Collection | Party Planet` });
  return (
    <SiteLayout>
      <PageHero eyebrow="Collection" title={title}
        breadcrumbs={[{ label: "Home", to: "/" }, { label: "Collections" }, { label: title }]} />
      <EmptyState title="Collection products land here" description="Curated, editorially-merchandised products will populate this collection." />
    </SiteLayout>
  );
};
export default Collection;
