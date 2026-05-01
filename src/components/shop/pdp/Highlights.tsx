import { Check } from "lucide-react";

export const Highlights = ({ items }: { items: string[] }) => (
  <ul className="space-y-2.5">
    {items.map((item) => (
      <li
        key={item}
        className="flex items-start gap-2.5 text-[13.5px] leading-relaxed text-foreground/75"
      >
        <Check className="mt-[3px] h-3.5 w-3.5 shrink-0 text-sage" strokeWidth={2} />
        <span>{item}</span>
      </li>
    ))}
  </ul>
);

export default Highlights;