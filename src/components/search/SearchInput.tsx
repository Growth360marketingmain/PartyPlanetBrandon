import { Search, X } from "lucide-react";
import { forwardRef, useId, type FormEvent } from "react";

type SearchInputProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: (value: string) => void;
  autoFocus?: boolean;
  placeholder?: string;
  label?: string;
  className?: string;
  inputClassName?: string;
  disabled?: boolean;
};

/**
 * Reusable premium search input.
 *
 * Improvements:
 * - Accessible label via sr-only text.
 * - Keyboard-friendly clear button.
 * - Stronger focus-visible states.
 * - Trims submitted values.
 * - Optional disabled state.
 * - Forwards ref for parent focus control.
 */
export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
  (
    {
      value,
      onChange,
      onSubmit,
      autoFocus = false,
      placeholder = "Search balloons, costumes, pinatas...",
      label = "Search products",
      className = "",
      inputClassName = "",
      disabled = false,
    },
    ref
  ) => {
    const inputId = useId();
    const hasValue = value.trim().length > 0;

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      const cleaned = value.trim();
      if (!cleaned) return;

      onSubmit?.(cleaned);
    };

    const handleClear = () => {
      onChange("");
    };

    return (
      <form
        role="search"
        onSubmit={handleSubmit}
        className={`group flex h-14 w-full items-center gap-3 rounded-full border border-header-border bg-white px-5 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.06),0_8px_20px_-12px_rgba(0,0,0,0.12)] transition-all focus-within:border-sage focus-within:ring-2 focus-within:ring-sage/20 ${
          disabled ? "cursor-not-allowed opacity-60" : ""
        } ${className}`}
      >
        <label htmlFor={inputId} className="sr-only">
          {label}
        </label>

        <Search
          className="h-5 w-5 shrink-0 text-foreground/55 transition-colors group-focus-within:text-sage"
          aria-hidden="true"
        />

        <input
          ref={ref}
          id={inputId}
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoFocus={autoFocus}
          disabled={disabled}
          placeholder={placeholder}
          autoComplete="off"
          enterKeyHint="search"
          className={`min-w-0 flex-1 bg-transparent text-[15px] text-foreground placeholder:text-foreground/40 focus:outline-none disabled:cursor-not-allowed ${inputClassName}`}
        />

        {hasValue && !disabled && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-foreground/45 transition-colors hover:bg-sage-soft hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage/30"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}

        <button
          type="submit"
          disabled={!hasValue || disabled}
          aria-label="Submit search"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-party-green text-white shadow-sm transition-all hover:scale-[1.04] hover:bg-party-green-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-party-green/40 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-40"
        >
          <Search className="h-4 w-4" aria-hidden="true" />
        </button>
      </form>
    );
  }
);

SearchInput.displayName = "SearchInput";

export default SearchInput;
