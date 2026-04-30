import { Truck, ShieldCheck, RefreshCw, Headphones } from "lucide-react";

const items = [
  { icon: Truck, label: "Free shipping over $50" },
  { icon: RefreshCw, label: "30-day returns" },
  { icon: ShieldCheck, label: "Secure checkout" },
  { icon: Headphones, label: "Real human support" },
];

export const TrustBadges = () => (
  <ul className="grid grid-cols-2 gap-3 rounded-[12px] bg-sage-soft/40 p-4 ring-1 ring-sage/15 sm:grid-cols-4">
    {items.map(({ icon: Icon, label }) => (
      <li key={label} className="flex items-center gap-2.5 text-[13px] text-foreground/80">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-sage ring-1 ring-sage/20">
          <Icon className="h-4 w-4" strokeWidth={1.8} />
        </span>
        <span className="font-medium leading-tight">{label}</span>
      </li>
    ))}
  </ul>
);

export default TrustBadges;