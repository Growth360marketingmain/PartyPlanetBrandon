import { Sparkles, Truck, Gift, Leaf, PartyPopper, Check } from "lucide-react";

const ICONS = [PartyPopper, Truck, Gift, Sparkles, Leaf, Check];

export const Highlights = ({ items }: { items: string[] }) => (
  <ul className="grid grid-cols-1 gap-x-5 gap-y-2.5 sm:grid-cols-2">
    {items.map((item, i) => {
      const Icon = ICONS[i % ICONS.length];
      return (
        <li
          key={item}
          className="flex items-start gap-2.5 text-[12.5px] leading-[1.5] text-foreground/75"
        >
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,hsl(var(--sage-soft)/0.85),hsl(var(--sage-soft)/0.35))] text-sage ring-1 ring-sage/15">
            <Icon className="h-3 w-3" strokeWidth={2.25} />
          </span>
          <span className="pt-0.5">{item}</span>
        </li>
      );
    })}
  </ul>
);

export default Highlights;