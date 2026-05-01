import type { Product } from "@/lib/woo";
import { getItemNumber, getProductBrand, getProductSku, getWeightLb } from "./derived";

export const SpecTable = ({ product }: { product: Product }) => {
  const rows: [string, React.ReactNode][] = [
    ["Item Number", getItemNumber(product)],
    ["SKU", getProductSku(product)],
    ["Brand", getProductBrand(product)],
    ["Category", product.categoryLabel],
    ["Weight", `${getWeightLb(product)} lb`],
    ["Stock", product.inStock ? "In stock" : "Out of stock"],
    ["Return Policy", "30 days"],
  ];
  return (
    <dl className="overflow-hidden rounded-[10px] border border-header-border">
      {rows.map(([label, value], i) => (
        <div
          key={label}
          className={`grid grid-cols-[150px_1fr] items-center gap-3 px-4 py-3 text-[14px] ${
            i % 2 === 0 ? "bg-sage-soft/25" : "bg-white"
          }`}
        >
          <dt className="font-semibold text-foreground/75">{label}</dt>
          <dd className="text-foreground/85">{value}</dd>
        </div>
      ))}
    </dl>
  );
};

export default SpecTable;