import { useMemo } from "react";
import { useDbProducts, dbRowToProduct } from "@/lib/woo/useDbProducts";
import ProductCategorySection, { ProductRowSkeleton } from "@/components/ProductCategorySection";

/** Homepage "Featured Products" row (animatronics), using the shared product tile. */
const RecommendedProducts = () => {
  const { rows, loading } = useDbProducts({
    category: "halloween-animatronics",
    includeChildren: true,
    sort: "featured",
    perPage: 8,
  });
  const items = useMemo(() => rows.slice(0, 8).map((r) => dbRowToProduct(r)), [rows]);

  if (loading && rows.length === 0) return <ProductRowSkeleton count={4} />;
  if (items.length === 0) return null;

  return (
    <ProductCategorySection
      eyebrow="Shop animatronics"
      title="Featured Products"
      seeAllHref="/shop/halloween-animatronics"
      products={items}
    />
  );
};

export default RecommendedProducts;
