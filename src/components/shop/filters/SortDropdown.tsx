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
  { value: "featured", label: "Featured" },
  { value: "best-sellers", label: "Best sellers" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to high" },
  { value: "price-desc", label: "Price: High to low" },
  { value: "name-asc", label: "Name: A–Z" },
  { value: "name-desc", label: "Name: Z–A" },
  { value: "in-stock", label: "In stock first" },
  { value: "on-sale", label: "Sale items" },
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
    <SelectTrigger className="h-10 w-[128px] rounded-xl border-header-border/80 bg-muted/55 text-[13px] font-medium shadow-none transition-colors hover:border-foreground/30 sm:w-[180px]">
      <span className="mr-1 hidden text-foreground/55 sm:inline">Sort by</span>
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