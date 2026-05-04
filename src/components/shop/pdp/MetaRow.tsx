import type { Product } from "@/lib/woo";
import { getProductSku, getProductBrand, getProductProfile } from "./derived";

export const MetaRow = ({ product }: { product: Product }) => {
  const sku = getProductSku(product);
  const brand = getProductBrand(product);
  const profile = getProductProfile(product);

  const items: Array<{ label: string; value: React.ReactNode }> = [];
  for (const m of profile.meta) {
    if (m === "sku") items.push({ label: "SKU", value: <span className="text-foreground/65">{sku}</span> });
    if (m === "brand")
      items.push({
        label: "Brand",
        value: (
          <a
            href="#"
            onClick={(e) => e.preventDefault()}
            className="text-sage hover:underline underline-offset-2"
          >
            {brand}
          </a>
        ),
      });
    if (m === "return")
      items.push({ label: "Returns", value: <span className="text-foreground/65">30 days, free</span> });
    if (m === "lead-time")
      items.push({ label: "Lead time", value: <span className="text-foreground/65">3–5 business days</span> });
    if (m === "rental-window")
      items.push({ label: "Rental window", value: <span className="text-foreground/65">4 hr · day · weekend</span> });
  }

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-foreground/70">
      {items.map((it, i) => (
        <span key={it.label} className="flex items-center gap-x-4">
          {i > 0 && <span className="h-3 w-px bg-header-border" aria-hidden />}
          <span>
            <span className="font-semibold text-foreground/80">{it.label}:</span>{" "}
            {it.value}
          </span>
        </span>
      ))}
    </div>
  );
};

export default MetaRow;