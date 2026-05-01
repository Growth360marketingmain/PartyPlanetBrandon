import { Check } from "lucide-react";

export const Highlights = ({ items }: { items: string[] }) => (
  <ul className="space-y-2">
    {items.map((item) => (
      <li
        key={item}
        className="flex items-start gap-2.5 text-[13.5px] leading-snug text-foreground/85"
      >
        <span className="mt-[3px] flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-sage text-sage-foreground">
          <Check className="h-2.5 w-2.5" strokeWidth={3} />
        </span>
        <span>{item}</span>
      </li>
    ))}
  </ul>
);

export default Highlights;