import { Truck } from "lucide-react";

/** Returns "Mon, May 4 – Wed, May 6" style for standard shipping window. */
const getDeliveryWindow = () => {
  const today = new Date();
  const start = new Date(today);
  start.setDate(today.getDate() + 3);
  const end = new Date(today);
  end.setDate(today.getDate() + 5);
  const fmt = (d: Date) =>
    d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
  return `${fmt(start)} – ${fmt(end)}`;
};

const ShippingEstimator = () => (
  <div className="mt-5 rounded-xl border border-header-border/60 bg-sage-soft/30 px-4 py-3 flex items-start gap-3">
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-background text-sage">
      <Truck className="h-4 w-4" />
    </span>
    <div className="text-[13px] leading-relaxed">
      <p className="font-semibold text-foreground">
        Get it <span className="text-sage">{getDeliveryWindow()}</span>
      </p>
      <p className="text-foreground/65 text-[12px]">
        Order in the next few hours for same-day dispatch · Free over $50
      </p>
    </div>
  </div>
);

export default ShippingEstimator;