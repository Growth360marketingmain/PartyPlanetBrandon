import { Truck, ShieldCheck, BadgeCheck, Headphones } from "lucide-react";

const items = [
  { icon: Truck, label: "Free Delivery Across the US!" },
  { icon: ShieldCheck, label: "Secure Payments" },
  { icon: BadgeCheck, label: "100% Satisfaction Guarantee!" },
  { icon: Headphones, label: "Top-Notch Support" },
];

export const SidebarTrustList = () => (
  <ul className="space-y-3.5">
    {items.map(({ icon: Icon, label }) => (
      <li key={label} className="flex items-center gap-2.5 text-[13px] text-foreground/85">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sage-soft/60 text-sage">
          <Icon className="h-3.5 w-3.5" strokeWidth={2} />
        </span>
        <span className="leading-tight">{label}</span>
      </li>
    ))}
  </ul>
);

export default SidebarTrustList;