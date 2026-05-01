import type { Product } from "@/lib/woo";
import { getProductSku, getProductBrand } from "./derived";

export const MetaRow = ({ product }: { product: Product }) => {
  const sku = getProductSku(product);
  const brand = getProductBrand(product);
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-foreground/70">
      <span>
        <span className="font-semibold text-foreground/80">SKU:</span>{" "}
        <span className="text-foreground/65">{sku}</span>
      </span>
      <span className="h-3 w-px bg-header-border" aria-hidden />
      <span>
        <span className="font-semibold text-foreground/80">Brand:</span>{" "}
        <a
          href="#"
          onClick={(e) => e.preventDefault()}
          className="text-sage hover:underline underline-offset-2"
        >
          {brand}
        </a>
      </span>
      <span className="h-3 w-px bg-header-border" aria-hidden />
      <span>
        <span className="font-semibold text-foreground/80">Return:</span>{" "}
        <span className="text-foreground/65">30 days</span>
      </span>
    </div>
  );
};

export default MetaRow;