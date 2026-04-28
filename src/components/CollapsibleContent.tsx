import { useState } from "react";

type Props = {
  children: React.ReactNode;
  /** Collapsed max-height in px. Defaults to 220. */
  maxHeight?: number;
};

/**
 * WoodMart-style collapsible block. Shows a fixed max-height with a
 * white gradient fade at the bottom while collapsed, plus a Read more /
 * Show less toggle.
 */
export default function CollapsibleContent({ children, maxHeight = 220 }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <div
        className="relative overflow-hidden transition-all duration-300"
        style={{ maxHeight: open ? "none" : `${maxHeight}px` }}
      >
        {children}
        {!open && (
          <div
            aria-hidden
            className="pointer-events-none absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-b from-transparent to-white"
          />
        )}
      </div>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="mt-3 text-sm font-semibold text-primary hover:underline"
      >
        {open ? "Show less" : "Read more"}
      </button>
    </div>
  );
}