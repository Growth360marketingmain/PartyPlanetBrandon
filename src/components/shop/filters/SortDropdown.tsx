import { ArrowUpDown } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type SortValue =
  | "featured"
  | "best-sellers"
  | "newest"
  | "price-asc"
  | "price-desc"
  | "name-asc"
  | "name-desc"
  | "in-stock"
  | "on-sale"
  | "updated"
  | "rating";

const options: { value: SortValue; label: string }[] = [
  { value: "featured", label: "Most relevant" },
  { value: "best-sellers", label: "Best sellers" },
  { value: "in-stock", label: "In stock first" },
  { value: "price-asc", label: "Price: Low to high" },
  { value: "price-desc", label: "Price: High to low" },
  { value: "on-sale", label: "Sale items" },
  { value: "newest", label: "Newest" },
  { value: "name-asc", label: "Name: A–Z" },
  { value: "name-desc", label: "Name: Z–A" },
  { value: "updated", label: "Recently updated" },
];

export const SortDropdown = ({
  value,
  onChange,
}: {
  value: SortValue;
  onChange: (v: SortValue) => void;
}) => (
  <Select value={value} onValueChange={(v) => onChange(v as SortValue)}>
    <SelectTrigger
      aria-label="Sort products"
      className="h-11 w-[136px] rounded-lg border-foreground/12 bg-background text-[13px] font-semibold text-foreground shadow-none transition-colors hover:border-foreground/30 focus:ring-2 focus:ring-sage/20 sm:w-[196px]"
    >
      <ArrowUpDown className="mr-1.5 h-3.5 w-3.5 flex-none text-foreground/45" />
      <span className="mr-1 hidden text-foreground/50 sm:inline">Sort</span>
      <SelectValue placeholder="Most relevant" />
    </SelectTrigger>
    <SelectContent className="rounded-lg">
      {options.map((o) => (
        <SelectItem key={o.value} value={o.value} className="text-[13px] font-medium">
          {o.label}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
);

export default SortDropdown;
