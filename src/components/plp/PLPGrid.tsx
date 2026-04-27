import type { MockProduct } from "@/lib/mockProducts";
import ProductCardPremium from "@/components/product/ProductCardPremium";

type Props = {
  products: MockProduct[];
  density: "comfortable" | "compact";
};

const PLPGrid = ({ products, density }: Props) => {
  const gridCols = density === "compact"
    ? "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5"
    : "grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4";
  return (
    <ul className={`grid gap-4 md:gap-5 ${gridCols} animate-fade-in`}>
      {products.map((p) => (
        <li key={p.id}>
          <ProductCardPremium product={p} density={density} />
        </li>
      ))}
    </ul>
  );
};

export default PLPGrid;