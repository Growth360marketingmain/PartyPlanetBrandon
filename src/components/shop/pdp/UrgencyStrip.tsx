import { Flame, Eye } from "lucide-react";
import type { Product } from "@/lib/woo";
import { getSoldRecently, getViewingNow } from "./derived";

export const UrgencyStrip = ({ product }: { product: Product }) => {
  const sold = getSoldRecently(product);
  const viewing = getViewingNow(product);
  return (
    <div className="space-y-1.5 text-[13px] text-foreground/75">
      <div className="flex items-center gap-2">
        <Flame className="h-4 w-4 text-[#e08a23]" strokeWidth={2} />
        <span>
          <span className="font-semibold text-foreground">{sold} items</span> sold in last 3 hours
        </span>
      </div>
      <div className="flex items-center gap-2">
        <Eye className="h-4 w-4 text-foreground/55" strokeWidth={2} />
        <span>
          <span className="font-semibold text-foreground">{viewing} people</span> are viewing this product right now
        </span>
      </div>
    </div>
  );
};

export default UrgencyStrip;