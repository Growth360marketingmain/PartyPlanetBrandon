import { Package, Truck, Store } from "lucide-react";

const OPTIONS = [
  { icon: Package, title: "Ship to Me", text: "Most party supplies & costumes ship nationwide" },
  { icon: Truck, title: "Local Delivery", text: "Balloon bouquets within 75 driving miles of Brandon" },
  { icon: Store, title: "Store Pickup", text: "939 Oakfield Dr, Brandon, FL" },
];

/** Explains the three ways to get an order. */
export const FulfillmentStrip = ({ className = "" }: { className?: string }) => (
  <section aria-label="How to get your order" className={`container ${className}`}>
    <ul className="grid gap-2 rounded-2xl border border-border bg-card p-3 sm:grid-cols-3 sm:gap-4 sm:p-4">
      {OPTIONS.map(({ icon: Icon, title, text }) => (
        <li key={title} className="flex items-start gap-3">
          <Icon className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
          <div>
            <p className="text-sm font-semibold text-foreground">{title}</p>
            <p className="text-xs text-muted-foreground">{text}</p>
          </div>
        </li>
      ))}
    </ul>
  </section>
);
