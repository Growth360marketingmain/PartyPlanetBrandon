import { Search, X } from "lucide-react";

export const SearchInput = ({
  value,
  onChange,
  onSubmit,
  autoFocus = false,
  placeholder = "Search balloons, costumes, piñatas…",
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit?: (v: string) => void;
  autoFocus?: boolean;
  placeholder?: string;
}) => (
  <form
    onSubmit={(e) => {
      e.preventDefault();
      onSubmit?.(value);
    }}
    className="flex h-14 w-full items-center gap-3 rounded-full border border-header-border bg-white px-5 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.06),0_8px_20px_-12px_rgba(0,0,0,0.12)] focus-within:border-sage focus-within:ring-2 focus-within:ring-sage/20"
  >
    <Search className="h-5 w-5 shrink-0 text-foreground/60" />
    <input
      type="search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      autoFocus={autoFocus}
      placeholder={placeholder}
      className="min-w-0 flex-1 bg-transparent text-[15px] text-foreground placeholder:text-foreground/40 focus:outline-none"
    />
    {value && (
      <button
        type="button"
        onClick={() => onChange("")}
        aria-label="Clear search"
        className="flex h-8 w-8 items-center justify-center rounded-full text-foreground/50 hover:bg-sage-soft hover:text-foreground"
      >
        <X className="h-4 w-4" />
      </button>
    )}
  </form>
);

export default SearchInput;