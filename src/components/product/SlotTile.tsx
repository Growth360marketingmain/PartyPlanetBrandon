import { Check, Eye, Lock, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type Props = {
  label: string;
  optional?: boolean;
  locked?: boolean;
  imageSrc?: string | null;
  imageBg?: string | null; // solid color circle when no image (e.g. latex color)
  selectedName?: string | null;
  onClick?: () => void;
  ariaLabel: string;
};

const SlotTile = ({
  label,
  optional,
  locked,
  imageSrc,
  imageBg,
  selectedName,
  onClick,
  ariaLabel,
}: Props) => {
  const filled = Boolean(selectedName || imageSrc || imageBg);

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={locked}
      aria-label={ariaLabel}
      className={cn(
        "group relative flex aspect-square w-full flex-col items-center justify-center gap-2 overflow-hidden rounded-[14px] border bg-white p-3 transition-all duration-200",
        "ring-1 ring-black/[0.06] shadow-[0_2px_10px_-4px_rgba(0,0,0,0.08)]",
        locked
          ? "cursor-default border-transparent"
          : filled
            ? "border-primary/60 ring-2 ring-primary/30 shadow-[0_4px_16px_-4px_rgba(0,0,0,0.14)]"
            : "border-dashed border-muted-foreground/30 hover:-translate-y-0.5 hover:border-primary/50 hover:ring-primary/20",
      )}
    >
      {/* Optional / Locked ribbon */}
      {optional && !filled && (
        <span className="absolute left-0 top-0 z-10 -translate-x-[28%] -translate-y-[6%] rotate-[-45deg] bg-pink-500 px-8 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white shadow-sm">
          Optional
        </span>
      )}

      {/* Filled state — show image / color */}
      {filled ? (
        <>
          {imageSrc ? (
            <img
              src={imageSrc}
              alt=""
              className="h-[58%] w-auto object-contain"
            />
          ) : imageBg ? (
            <span
              aria-hidden
              className="block h-[55%] w-[55%] rounded-full ring-1 ring-black/10 shadow-inner"
              style={{ backgroundColor: imageBg }}
            />
          ) : null}
          <span className="line-clamp-2 px-1 text-center text-[11px] font-medium text-foreground/80 leading-tight">
            {selectedName ?? label}
          </span>
          {!locked && (
            <span className="absolute right-1.5 top-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground shadow">
              <Check className="h-3 w-3" />
            </span>
          )}
          {locked && (
            <span className="absolute right-1.5 top-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-foreground/80 text-white">
              <Lock className="h-3 w-3" />
            </span>
          )}
        </>
      ) : (
        <>
          <span
            aria-hidden
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary"
          >
            <Plus className="h-5 w-5" />
          </span>
          <span className="px-1 text-center text-[11px] font-medium text-muted-foreground leading-tight">
            {locked ? label : "Please select a product!"}
          </span>
        </>
      )}

      {/* Bottom action label like Party Planet ("View / Bag") */}
      {locked && (
        <span className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between border-t border-black/5 bg-muted/50 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Eye className="h-3 w-3" /> View
          </span>
          <Badge variant="secondary" className="h-4 px-1.5 text-[9px] font-bold">
            Included
          </Badge>
        </span>
      )}
    </button>
  );
};

export default SlotTile;