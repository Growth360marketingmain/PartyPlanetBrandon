import { useState } from "react";
import { ShoppingBag, X } from "lucide-react";
import { toast } from "sonner";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

type Variant = { group: string; values: string[] };

type Props = {
  productName: string;
  price: number;
  variants?: Variant[];
  trigger?: React.ReactNode;
};

/**
 * Compact size/option picker that opens from the PLP card's Quick add CTA.
 * If the product has no variants we don't render the popover — the parent
 * card's button calls add-to-cart directly.
 */
const QuickAddPopover = ({ productName, price, variants = [], trigger }: Props) => {
  const [picks, setPicks] = useState<Record<string, string>>({});
  const [open, setOpen] = useState(false);

  const allPicked = variants.every((v) => picks[v.group]);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!allPicked) return;
    toast.success(`Added: ${productName}`, {
      description: Object.entries(picks).map(([k, v]) => `${k}: ${v}`).join(" · ") || `$${price.toFixed(2)}`,
    });
    setOpen(false);
    setPicks({});
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}>
        {trigger ?? (
          <button
            type="button"
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-foreground text-background px-4 py-2.5 text-xs font-semibold hover:opacity-95"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Quick add
          </button>
        )}
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align="center"
        className="w-72 p-4 rounded-2xl border-header-border"
        onClick={(e) => e.preventDefault()}
      >
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-wide text-foreground/55 font-semibold">Quick add</p>
            <p className="text-sm font-semibold text-foreground line-clamp-1">{productName}</p>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={(e) => { e.preventDefault(); setOpen(false); }}
            className="text-foreground/50 hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {variants.map((v) => (
          <div key={v.group} className="mb-3">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-foreground/60 mb-1.5">
              {v.group}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {v.values.slice(0, 8).map((val) => {
                const active = picks[v.group] === val;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={(e) => { e.preventDefault(); setPicks((p) => ({ ...p, [v.group]: val })); }}
                    className={`min-w-9 rounded-full px-3 py-1 text-xs font-medium border transition-all ${
                      active
                        ? "bg-foreground text-background border-foreground"
                        : "bg-background text-foreground border-header-border hover:border-foreground/40"
                    }`}
                  >
                    {val}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={handleAdd}
          disabled={!allPicked}
          className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-full bg-foreground text-background px-4 py-2.5 text-xs font-semibold hover:opacity-95 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ShoppingBag className="h-3.5 w-3.5" />
          Add to cart · ${price.toFixed(2)}
        </button>
      </PopoverContent>
    </Popover>
  );
};

export default QuickAddPopover;