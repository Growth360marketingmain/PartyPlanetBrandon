import { Truck, ShieldCheck, BadgeCheck, Headphones } from "lucide-react";

const items = [
  { icon: Truck, label: "Free Delivery Across the US!" },
  { icon: ShieldCheck, label: "Secure Payments" },
  { icon: BadgeCheck, label: "100% Satisfaction Guarantee!" },
  { icon: Headphones, label: "Top-Notch Support" },
];

export const SidebarTrustList = () => (
  <ul className="space-y-3">
    {items.map(({ icon: Icon, label }) => (
      <li key={label} className="flex items-center gap-2.5 text-[13px] text-foreground/80">
        <Icon className="h-4 w-4 shrink-0 text-sage" strokeWidth={2} />
        <span className="font-medium">{label}</span>
      </li>
    ))}
  </ul>
);

export default SidebarTrustList;