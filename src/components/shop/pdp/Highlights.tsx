import { Sparkles, Truck, Gift, Leaf, PartyPopper, Check } from "lucide-react";

const ICONS = [PartyPopper, Truck, Gift, Sparkles, Leaf, Check];

export const Highlights = ({ items }: { items: string[] }) => (
  <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
    {items.map((item, i) => {
      const Icon = ICONS[i % ICONS.length];
      return (
        <li
          key={item}
          className="flex items-start gap-2.5 text-[13px] leading-snug text-foreground/80"
        >
          <span className="mt-px flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sage-soft/55 text-sage">
            <Icon className="h-3.5 w-3.5" strokeWidth={2} />
          </span>
          <span className="pt-1">{item}</span>
        </li>
      );
    })}
  </ul>
);

export default Highlights;