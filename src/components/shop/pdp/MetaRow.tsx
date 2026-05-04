import type { Product } from "@/lib/woo";
import { Hash, Tag, RotateCcw, Clock, CalendarRange } from "lucide-react";
import { getProductSku, getProductBrand, getProductProfile } from "./derived";

type LucideIcon = typeof Hash;

export const MetaRow = ({ product }: { product: Product }) => {
  const sku = getProductSku(product);
  const brand = getProductBrand(product);
  const profile = getProductProfile(product);

  const items: Array<{ key: string; icon: LucideIcon; label: string; value: React.ReactNode }> = [];
  for (const m of profile.meta) {
    if (m === "sku")
      items.push({ key: "sku", icon: Hash, label: "SKU", value: sku });
    if (m === "brand")
      items.push({
        key: "brand",
        icon: Tag,
        label: "Brand",
        value: (
          <a
            href="#"
            onClick={(e) => e.preventDefault()}
            className="text-foreground hover:text-sage transition-colors"
          >
            {brand}
          </a>
        ),
      });
    if (m === "return")
      items.push({ key: "return", icon: RotateCcw, label: "Returns", value: "30 days, free" });
    if (m === "lead-time")
      items.push({ key: "lead", icon: Clock, label: "Lead time", value: "3–5 business days" });
    if (m === "rental-window")
      items.push({ key: "rental", icon: CalendarRange, label: "Rental window", value: "4 hr · day · weekend" });
  }

  return (
    <dl className="grid grid-cols-1 gap-2 sm:grid-cols-3">
      {items.map(({ key, icon: Icon, label, value }) => (
        <div
          key={key}
          className="group flex items-center gap-2.5 rounded-xl border border-border-subtle/70 bg-card/60 px-3 py-2.5 backdrop-blur-sm transition-colors hover:border-sage/30 hover:bg-card"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sage-soft/50 text-sage">
            <Icon className="h-3.5 w-3.5" strokeWidth={2.25} />
          </span>
          <div className="flex min-w-0 flex-col leading-tight">
            <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-foreground/45">
              {label}
            </dt>
            <dd className="truncate text-[12.5px] font-medium text-foreground/85">
              {value}
            </dd>
          </div>
        </div>
      ))}
    </dl>
  );
};

export default MetaRow;