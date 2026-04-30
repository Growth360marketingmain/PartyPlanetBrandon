import { Truck } from "lucide-react";
import { Progress } from "@/components/ui/progress";

export const FreeShippingBar = ({
  subtotal,
  threshold,
}: {
  subtotal: number;
  threshold: number;
}) => {
  const remaining = Math.max(0, threshold - subtotal);
  const pct = Math.min(100, (subtotal / threshold) * 100);
  const reached = remaining === 0;

  return (
    <div className="rounded-[12px] bg-sage-soft/60 p-3 ring-1 ring-sage/15">
      <p className="flex items-center gap-2 text-[13px] font-medium text-foreground">
        <Truck className="h-4 w-4 text-sage" />
        {reached ? (
          <span>You've unlocked <strong>free shipping</strong>! 🎉</span>
        ) : (
          <span>
            Add <strong>${remaining.toFixed(2)}</strong> more for free shipping
          </span>
        )}
      </p>
      <Progress value={pct} className="mt-2 h-2 bg-white/70 [&>div]:bg-sage" />
    </div>
  );
};

export default FreeShippingBar;