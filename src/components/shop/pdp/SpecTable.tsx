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
    <div>
      <h4 className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-foreground/55">
        Specifications
      </h4>
      <dl className="mt-3 overflow-hidden rounded-2xl border border-border-subtle bg-card/60 divide-y divide-border-subtle">
        {rows.map(([label, value]) => (
          <div
            key={label}
            className="grid grid-cols-[140px_1fr] items-center gap-3 px-4 py-3 text-[13.5px]"
          >
            <dt className="text-foreground/55">{label}</dt>
            <dd className="font-medium text-foreground/90">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
};

export default SpecTable;