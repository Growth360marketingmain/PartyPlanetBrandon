import { Truck, ShieldCheck, RotateCcw, MessageCircle } from "lucide-react";

const items = [
  { icon: Truck, label: "Free US delivery on orders over $75" },
  { icon: RotateCcw, label: "30-day returns, no questions asked" },
  { icon: ShieldCheck, label: "Secure encrypted checkout" },
  { icon: MessageCircle, label: "Real humans, 7 days a week" },
];

export const SidebarTrustList = () => (
  <ul className="space-y-3.5">
    {items.map(({ icon: Icon, label }) => (
      <li key={label} className="flex items-start gap-3 text-[13px] leading-snug text-foreground/70">
        <Icon className="mt-[2px] h-4 w-4 shrink-0 text-foreground/55" strokeWidth={1.5} />
        <span>{label}</span>
      </li>
    ))}
  </ul>
);

export default SidebarTrustList;