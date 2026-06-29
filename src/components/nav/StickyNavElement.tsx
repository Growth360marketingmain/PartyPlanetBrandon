import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type StickyNavStyle = "icon-only" | "text-only" | "text" | "icon-and-text";
export type StickyNavMouseEvent = "click" | "hover";
export type StickyNavWrapType = "icon_only" | "text_only" | "icon_and_text";

export interface StickyNavElementProps {
  /** Visual style variant. */
  style?: StickyNavStyle;
  /** Numeric design token from the WoodMart options (1–8). */
  iconDesign?: string;
  /** Numeric design token for text-only variants. */
  textDesign?: string;
  /** Whether the trigger uses a custom icon. */
  iconType?: "default" | "custom";
  /** How the menu opens. */
  mouseEvent?: StickyNavMouseEvent;
  /** When clicking, close the dropdown after the cursor leaves. */
  closeMenuMouseout?: boolean;
  /** Combination of icon + text on the trigger. */
  wrapType?: StickyNavWrapType;
  /** Stable id used to scope custom WHB- styles. */
  id?: string;
  /** Trigger contents — usually an icon and/or label. */
  trigger: ReactNode;
  /** Dropdown contents. */
  children?: ReactNode;
  className?: string;
}

/**
 * React port of WoodMart's `templates/header/elements/sticky-nav-element.php`.
 * Class-name composition mirrors the original PHP so existing CSS that targets
 * `.wd-style-*`, `.wd-design-*`, `.wd-tools-custom-icon`, `.wd-with-wrap`,
 * `.wd-close-menu-mouseout`, `.wd-event-hover`, and `.wd-tools-inner` keeps
 * working — but the structure, state, and interaction model are React-native.
 */
export const StickyNavElement = ({
  style = "icon-only",
  iconDesign,
  textDesign,
  iconType = "default",
  mouseEvent = "click",
  closeMenuMouseout = false,
  wrapType,
  id,
  trigger,
  children,
  className,
}: StickyNavElementProps) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  // Click-outside to close (click mode only).
  useEffect(() => {
    if (mouseEvent !== "click" || !open) return;
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [mouseEvent, open]);

  // Close on Escape for accessibility.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const isTextOnly = style === "text-only";

  const showToolsInner =
    (isTextOnly && textDesign && ["6", "7"].includes(textDesign)) ||
    (style === "text" &&
      iconDesign &&
      wrapType === "icon_and_text" &&
      ["6", "7"].includes(iconDesign)) ||
    (!isTextOnly && iconDesign === "8");

  const withWrap =
    wrapType === "icon_and_text" &&
    style === "text" &&
    iconDesign &&
    ["6", "7"].includes(iconDesign);

  // Mirrors the PHP class composition exactly.
  const wrapperClass = cn(
    "wd-tools-element relative inline-flex items-center",
    `wd-style-${style}`,
    iconType === "custom" && "wd-tools-custom-icon",
    !isTextOnly && iconDesign && `wd-design-${iconDesign}`,
    isTextOnly && textDesign && `wd-design-${textDesign}-text`,
    withWrap && "wd-with-wrap",
    mouseEvent === "click" && closeMenuMouseout && "wd-close-menu-mouseout",
    mouseEvent === "hover" && "wd-event-hover",
    id && `whb-${id}`,
    className,
  );

  // Hover-intent handlers are wired only when the element opts in.
  const hoverHandlers =
    mouseEvent === "hover"
      ? {
          onMouseEnter: () => setOpen(true),
          onMouseLeave: () => setOpen(false),
          onFocus: () => setOpen(true),
          onBlur: (e: React.FocusEvent<HTMLDivElement>) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
          },
        }
      : {};

  return (
    <div ref={rootRef} className={wrapperClass} {...hoverHandlers}>
      <button
        type="button"
        aria-haspopup={children ? "menu" : undefined}
        aria-expanded={children ? open : undefined}
        onClick={
          mouseEvent === "click" && children
            ? () => setOpen((v) => !v)
            : undefined
        }
        className={cn(
          "wd-tools-icon group inline-flex items-center gap-2 rounded-full border border-header-border bg-card px-3.5 py-2 text-sm font-semibold text-foreground transition-all duration-200",
          "hover:-translate-y-0.5 hover:border-sage hover:text-sage",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          open && "border-sage text-sage shadow-[0_6px_18px_-10px_hsl(var(--sage)/0.45)]",
        )}
      >
        {showToolsInner ? (
          <span className="wd-tools-inner inline-flex items-center gap-2">
            {trigger}
          </span>
        ) : (
          trigger
        )}
      </button>

      {children && open && (
        <div
          role="menu"
          className={cn(
            "wd-dropdown absolute left-1/2 top-full z-50 mt-2 min-w-[14rem] -translate-x-1/2",
            "rounded-2xl border border-header-border/70 bg-card p-2 shadow-[0_18px_40px_-22px_rgba(15,30,25,0.25)]",
            "duration-150 animate-in fade-in zoom-in-95",
          )}
        >
          {children}
        </div>
      )}
    </div>
  );
};

export default StickyNavElement;