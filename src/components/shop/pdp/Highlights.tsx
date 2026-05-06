import { Sparkles, Truck, Gift, Leaf, PartyPopper, Check } from "lucide-react";

const ICONS = [PartyPopper, Truck, Gift, Sparkles, Leaf, Check];

export const Highlights = ({ items }: { items: string[] }) => (
  <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
    {items.map((item, i) => {
      const Icon = ICONS[i % ICONS.length];
      return (
        <li
          key={item}
          className="group flex items-center gap-2.5 rounded-xl border border-border-subtle bg-card/60 px-3 py-2.5 text-[12.5px] leading-snug text-foreground/80 transition-colors hover:border-sage/30 hover:bg-sage/[0.04]"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sage/10 text-sage ring-1 ring-sage/15">
            <Icon className="h-3.5 w-3.5" strokeWidth={2.25} />
          </span>
          <span className="min-w-0 flex-1">{item}</span>
        </li>
      );
    })}
  </ul>
);

export default Highlights;