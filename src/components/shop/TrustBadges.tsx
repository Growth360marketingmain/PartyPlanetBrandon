import { Truck, ShieldCheck, RefreshCw, Headphones } from "lucide-react";

const items = [
  { icon: Truck, title: "Free shipping", note: "On orders over $50" },
  { icon: RefreshCw, title: "30-day returns", note: "No questions asked" },
  { icon: ShieldCheck, title: "Secure checkout", note: "Encrypted & verified" },
  { icon: Headphones, title: "Human support", note: "7 days a week" },
];

export const TrustBadges = () => (
  <ul
    className="
      relative grid grid-cols-2 overflow-hidden rounded-[14px]
      bg-gradient-to-br from-sage-soft/70 via-background to-sage-soft/40
      ring-1 ring-sage/20
      shadow-[0_1px_0_rgba(255,255,255,0.7)_inset,0_10px_30px_-18px_rgba(45,90,61,0.35)]
      sm:grid-cols-4
    "
  >
    {items.map(({ icon: Icon, title, note }, i) => (
      <li
        key={title}
        className={`
          group relative flex items-center gap-3 px-4 py-3.5
          transition-colors hover:bg-white/55
          ${i < items.length - 1 ? "sm:border-r sm:border-sage/15" : ""}
          ${i % 2 === 0 ? "border-r border-sage/15 sm:border-r" : ""}
          ${i < 2 ? "border-b border-sage/15 sm:border-b-0" : ""}
        `}
      >
        <span
          aria-hidden
          className="
            relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full
            bg-white text-sage ring-1 ring-sage/25
            shadow-[0_2px_6px_-2px_rgba(45,90,61,0.25)]
            transition-transform duration-300 group-hover:-translate-y-0.5
          "
        >
          <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
        </span>
        <span className="min-w-0 leading-tight">
          <span className="block text-[13px] font-semibold text-foreground">
            {title}
          </span>
          <span className="block text-[11.5px] text-foreground/55">
            {note}
          </span>
        </span>
      </li>
    ))}
  </ul>
);

export default TrustBadges;