import type { Product } from "@/lib/woo";
import { getProductProfile } from "./derived";
import { isFinalSaleProduct } from "@/lib/checkout/policy-consent";

const titleCase = (s: string) =>
  s
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");

const fmtList = (arr?: string[] | null) => {
  if (!arr || arr.length === 0) return null;
  return arr.map(titleCase).join(", ");
};

const fmt = (v?: string | null) => (v && v.trim() ? titleCase(v) : null);

export const SpecTable = ({ product }: { product: Product }) => {
  const profile = getProductProfile(product);
  const isBalloon = profile.kind === "balloon" || profile.kind === "bouquet";

  const rows: [string, React.ReactNode][] = [];
  const push = (label: string, value: React.ReactNode | null | undefined) => {
    if (value == null || value === "" || value === false) return;
    rows.push([label, value]);
  };

  push("SKU", product.sku);
  push("Brand", fmt(product.brand));
  push("Category", product.categoryLabel || null);
  push("Type", fmt(product.productTypeNorm));

  // Balloon-specific
  push("Balloon type", fmt(product.balloonType));
  push("Inflation", fmt(product.inflationType));
  push("Shape", fmt(product.shape));
  push("Finish", fmt(product.finish));

  // Sizing & packaging
  if (product.sizes && product.sizes.length) push("Size", product.sizes.join(", "));
  else push("Size", fmt(product.sizeGroup));
  if (product.packCount) push("Pack of", product.packCount);

  // Materials & color
  push("Material", fmtList(product.material));
  push("Color", fmtList(product.colorExact?.length ? product.colorExact : product.colorFamily));

  // Theme / occasion
  push("Theme", fmtList(product.theme));
  push("Character", fmtList(product.characterName));
  push("License", fmtList(product.license));
  push("Occasion", fmtList(product.occasion));
  push("Holiday", fmtList(product.holiday));
  push("Age group", fmt(product.ageGroup));

  // Use & care
  push("Use", fmt(product.indoorOutdoor));
  push("Reusable", fmt(product.reusableDisposable));

  // Stock & returns (always last, derived)
  push(
    "Stock",
    product.inStock
      ? typeof product.stockQuantity === "number" && product.manageStock
        ? `${product.stockQuantity} in stock`
        : "In stock"
      : "Out of stock",
  );
  push(
    "Returns",
    isBalloon || profile.kind === "custom" || isFinalSaleProduct(product)
      ? "Final sale"
      : "10 days, free",
  );

  return (
    <div>
      <h4 className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-foreground/70">
        Specifications
      </h4>
      {rows.length === 0 ? (
        <p className="mt-3 text-[13.5px] text-foreground/70">
          No additional specifications listed for this product.
        </p>
      ) : (
        <dl className="mt-3 overflow-hidden rounded-2xl border border-border-subtle bg-card/60 divide-y divide-border-subtle">
          {rows.map(([label, value]) => (
            <div
              key={label}
              className="grid grid-cols-[140px_1fr] items-start gap-3 px-4 py-3 text-[13.5px]"
            >
              <dt className="text-foreground/70">{label}</dt>
              <dd className="font-medium text-foreground/90">{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
};

export default SpecTable;