import { Check } from "lucide-react";

export const Highlights = ({ items }: { items: string[] }) => (
  <ul className="space-y-2">
    {items.map((item) => (
      <li key={item} className="flex items-start gap-2 text-[14px] leading-snug text-foreground/80">
        <Check className="mt-0.5 h-4 w-4 shrink-0 text-sage" strokeWidth={2.5} />
        <span>{item}</span>
      </li>
    ))}
  </ul>
);

export default Highlights;