import { cn } from "@/lib/utils";
import type { Topper } from "./BouquetCustomizer";

const COLOR_CLASSES: Record<string, string> = {
  Red: "bg-red-500",
  Pink: "bg-pink-400",
  Gold: "bg-yellow-400",
  Silver: "bg-slate-300",
  White: "bg-white border border-black/10",
  Black: "bg-zinc-900",
  Blue: "bg-blue-500",
  Purple: "bg-purple-500",
  Green: "bg-green-500",
  Yellow: "bg-yellow-300",
  "Rose Gold": "bg-rose-300",
  "Pastel Blue": "bg-sky-200",
};

type Props = {
  topper: Topper;
  selectedColors: string[];
};

const ProductGallery = ({ topper, selectedColors }: Props) => {
  const colors = selectedColors.length > 0 ? selectedColors : ["White"];

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-square w-full overflow-hidden rounded-[14px] bg-muted ring-1 ring-black/[0.06] shadow-[0_4px_18px_-6px_rgba(0,0,0,0.10)]">
        <img
          key={topper.id}
          src={topper.image}
          alt={`${topper.name} bouquet preview`}
          className="h-full w-full object-contain p-6 transition-opacity duration-300 animate-in fade-in"
        />
      </div>

      <div className="rounded-[12px] border bg-card p-4">
        <p className="text-[13px] font-semibold text-foreground">Live bouquet preview</p>
        <p className="mt-0.5 text-[12px] text-muted-foreground">
          Image changes when you pick a topper. Swatches show your latex colors.
        </p>
        <div className="mt-3 flex items-center justify-center gap-2.5">
          {Array.from({ length: 5 }).map((_, i) => {
            const color = colors[i % colors.length];
            return (
              <span
                key={i}
                aria-label={color}
                className={cn(
                  "h-9 w-9 rounded-full shadow-sm ring-1 ring-black/10",
                  COLOR_CLASSES[color] ?? "bg-white border border-black/10",
                )}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ProductGallery;