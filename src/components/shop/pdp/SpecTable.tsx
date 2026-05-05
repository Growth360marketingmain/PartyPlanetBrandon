import type { Product } from "@/lib/woo";
import { getItemNumber, getProductBrand, getProductSku, getWeightLb, getProductProfile } from "./derived";

export const SpecTable = ({ product }: { product: Product }) => {
  const profile = getProductProfile(product);
  const rows: [string, React.ReactNode][] = [
    ["Item Number", getItemNumber(product)],
    ["SKU", getProductSku(product)],
    ["Brand", getProductBrand(product)],
  ];
  if (product.categoryLabel) rows.push(["Category", product.categoryLabel]);
  if (profile.showWeight) rows.push(["Weight", `${getWeightLb(product)} lb`]);
  if (profile.kind === "rental") {
    rows.push(["Rental window", "4 hr · full day · weekend"]);
    rows.push(["Setup", "Included in Tampa Bay"]);
  }
  if (profile.kind === "custom") {
    rows.push(["Lead time", "3–5 business days"]);
    rows.push(["Proof", "Free digital proof before print"]);
  }
  if (profile.kind === "balloon") {
    rows.push(["Inflation", "Helium fill available in store"]);
  }
  rows.push(["Stock", product.inStock ? "In stock" : "Out of stock"]);
  rows.push(["Returns", profile.kind === "custom" ? "Custom items final sale" : "30 days, free"]);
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