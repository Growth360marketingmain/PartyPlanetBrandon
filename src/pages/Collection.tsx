import { useMemo } from "react";
import { useParams } from "react-router-dom";
import PLPTemplate from "@/components/plp/PLPTemplate";
import EditorialHero from "@/components/sections/EditorialHero";
import CollectionIntro from "@/components/sections/CollectionIntro";
import TrustHighlights from "@/components/sections/TrustHighlights";
import ImageTextBlock from "@/components/sections/ImageTextBlock";
import EcoStorySection from "@/components/sections/EcoStorySection";
import CommunityCTA from "@/components/sections/CommunityCTA";
import RecentlyViewed from "@/components/product/RecentlyViewed";
import { getCollectionMeta } from "@/config/collectionMeta";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { getAllMockProducts } from "@/lib/mockProducts";

const Collection = () => {
  const { slug = "featured" } = useParams();
  const meta = getCollectionMeta(slug);
  useDocumentMeta({
    title: `${meta.title} Collection | Party Planet`,
    description: meta.description,
  });

  const products = useMemo(() => {
    const all = getAllMockProducts();
    return meta.filter ? all.filter(meta.filter) : all;
  }, [meta]);

  const hero = (
    <EditorialHero
      variant="full-bleed"
      eyebrow={meta.eyebrow}
      title={meta.title}
      description={meta.description}
      image={meta.image}
      breadcrumbs={[
        { label: "Home", to: "/" },
        { label: "Collections" },
        { label: meta.title },
      ]}
    />
  );

  const topSections = (
    <CollectionIntro
      eyebrow="Why we love it"
      title={`The ${meta.title.toLowerCase()} edit`}
      body={meta.description}
    />
  );

  const bottomSections = (
    <>
      <TrustHighlights />
      <ImageTextBlock
        eyebrow="Behind the scenes"
        title="Curated by humans, not algorithms"
        body="Every collection is hand-assembled by our editors — sourced from independent makers and tested at real parties before it lands here."
        image={meta.image}
        cta={{ label: "Read editor notes", to: "/blog" }}
      />
      <EcoStorySection />
      <RecentlyViewed />
      <CommunityCTA />
    </>
  );

  return (
    <PLPTemplate
      hero={hero}
      topSections={topSections}
      bottomSections={bottomSections}
      products={products}
      emptyState={{ categoryName: meta.title }}
      resetKey={slug}
    />
  );
};

export default Collection;
