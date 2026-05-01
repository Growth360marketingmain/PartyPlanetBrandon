import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type SortValue = "featured" | "price-asc" | "price-desc" | "newest" | "rating";

const options: { value: SortValue; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "rating", label: "Top rated" },
  { value: "price-asc", label: "Price: Low to high" },
  { value: "price-desc", label: "Price: High to low" },
];

export const SortDropdown = ({
  value,
  onChange,
}: {
  value: SortValue;
  onChange: (v: SortValue) => void;
}) => (
  <Select value={value} onValueChange={(v) => onChange(v as SortValue)}>
    <SelectTrigger className="h-10 w-[200px] rounded-full border-header-border/80 bg-card text-[13px] font-medium shadow-soft transition-colors hover:border-sage/50">
      <span className="text-foreground/55 mr-1">Sort:</span>
      <SelectValue placeholder="Featured" />
    </SelectTrigger>
    <SelectContent>
      {options.map((o) => (
        <SelectItem key={o.value} value={o.value} className="text-[13px] font-medium">
          {o.label}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
);

export default SortDropdown;