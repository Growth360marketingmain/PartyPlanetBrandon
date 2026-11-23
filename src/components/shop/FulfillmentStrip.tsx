import { Package, Truck, Store } from "lucide-react";

const OPTIONS = [
  { icon: Package, title: "Ship to Me", text: "Most party supplies & costumes ship nationwide" },
  { icon: Truck, title: "Local Delivery", text: "Balloon bouquets within 75 driving miles of Brandon" },
  { icon: Store, title: "Store Pickup", text: "939 Oakfield Dr, Brandon, FL" },
];

/** Explains the three ways to get an order, as a quiet row between thin lines. */
export const FulfillmentStrip = ({ className = "" }: { className?: string }) => (
  <section aria-label="How to get your order" className={`mx-auto w-full max-w-[1400px] px-4 md:px-6 ${className}`}>
    <ul className="grid gap-4 border-y border-border-subtle py-5 sm:grid-cols-3 sm:gap-6">
      {OPTIONS.map(({ icon: Icon, title, text }) => (
        <li key={title} className="flex items-center gap-3.5">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-secondary">
            <Icon className="h-5 w-5 text-foreground" strokeWidth={1.5} aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="text-[14.5px] font-semibold text-foreground">{title}</p>
            <p className="text-[13.5px] text-muted-foreground">{text}</p>
          </div>
        </li>
      ))}
    </ul>
  </section>
);
