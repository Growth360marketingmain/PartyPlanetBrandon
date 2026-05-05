import { Sparkles, CircleDot, Scale } from "lucide-react";
import type { SteppedSelection } from "./SteppedBouquetBuilder";

/**
 * Shows the real bouquet product photo as the hero image, with a
 * compact "Your picks" strip overlaid so customers can see exactly
 * which topper, latex balloons, and weight they've chosen.
 */
export default function BouquetPreview({
  selection,
  fallbackImage,
  productName,
}: {
  selection: SteppedSelection;
  fallbackImage: string | null;
  productName: string;
}) {
  const topper = selection.topper[0] ?? null;
  const latexGroups: { id: string; image: string | null; name: string; count: number }[] = [];
  const seen = new Map<string, number>();
  for (const it of selection.latex) {
    const idx = seen.get(it.id);
    if (idx == null) {
      seen.set(it.id, latexGroups.length);
      latexGroups.push({ id: it.id, image: it.image ?? null, name: it.name, count: 1 });
    } else {
      latexGroups[idx].count += 1;
    }
  }
  const weight = selection.weight[0] ?? null;
  const hasAnyPick = !!topper || latexGroups.length > 0 || !!weight;

  const slots: {
    key: "topper" | "latex" | "weight";
    label: string;
    icon: JSX.Element;
    item: { image: string | null; name: string } | null;
    badge?: string;
    extras?: { image: string | null; name: string }[];
  }[] = [
    {
      key: "topper",
      label: "Topper",
      icon: <Sparkles className="h-3.5 w-3.5" />,
      item: topper ? { image: topper.image, name: topper.name } : null,
    },
    {
      key: "latex",
      label: "Latex",
      icon: <CircleDot className="h-3.5 w-3.5" />,
      item: latexGroups[0] ? { image: latexGroups[0].image, name: latexGroups[0].name } : null,
      badge: selection.latex.length > 0 ? `×${selection.latex.length}` : undefined,
      extras: latexGroups.slice(1).map((g) => ({ image: g.image, name: g.name })),
    },
    {
      key: "weight",
      label: "Weight",
      icon: <Scale className="h-3.5 w-3.5" />,
      item: weight ? { image: weight.image, name: weight.name } : null,
    },
  ];

  return (
    <div className="flex flex-col-reverse gap-4 sm:flex-row sm:gap-5">
      {/* Polaroid pick strip — mirrors Gallery thumbnail rail */}
      <div className="flex shrink-0 gap-2.5 overflow-x-auto sm:flex-col sm:overflow-visible">
        {slots.map((slot, i) => {
          const tilt = (i % 3) - 1;
          const filled = !!slot.item;
          return (
            <div
              key={slot.key}
              style={{ transform: `rotate(${filled ? 0 : tilt * 1.8}deg)` }}
              className={
                "group/thumb relative h-[76px] w-[76px] shrink-0 overflow-hidden rounded-[10px] bg-white p-1.5 shadow-[0_1px_2px_hsl(220_15%_20%/0.08),0_6px_14px_-8px_hsl(220_15%_20%/0.18)] transition-all duration-300 hover:rotate-0 hover:-translate-y-0.5 " +
                (filled
                  ? "ring-2 ring-sage ring-offset-2 ring-offset-background"
                  : "ring-1 ring-dashed ring-border-subtle")
              }
              title={slot.item?.name ?? slot.label}
            >
              <span className="relative block h-full w-full overflow-hidden rounded-[6px] bg-bg-warm">
                {slot.item?.image ? (
                  <img
                    src={slot.item.image}
                    alt={slot.item.name}
                    className="h-full w-full object-cover animate-in fade-in zoom-in-95 duration-200"
                  />
                ) : (
                  <span className="flex h-full w-full flex-col items-center justify-center gap-0.5 text-foreground/40">
                    {slot.icon}
                    <span className="text-[8.5px] font-bold uppercase tracking-[0.14em]">
                      {slot.label}
                    </span>
                  </span>
                )}
                {slot.badge && (
                  <span className="absolute right-0.5 top-0.5 rounded-full bg-foreground px-1.5 py-0.5 text-[9px] font-bold tabular-nums text-background shadow-sm">
                    {slot.badge}
                  </span>
                )}
                {slot.extras && slot.extras.length > 0 && (
                  <span className="absolute bottom-0.5 left-0.5 flex -space-x-1">
                    {slot.extras.slice(0, 3).map((e, j) => (
                      <span
                        key={j}
                        className="h-3.5 w-3.5 overflow-hidden rounded-full border border-white bg-bg-warm ring-1 ring-foreground/10"
                      >
                        {e.image && (
                          <img src={e.image} alt={e.name} className="h-full w-full object-cover" />
                        )}
                      </span>
                    ))}
                  </span>
                )}
              </span>
            </div>
          );
        })}
      </div>

      {/* Hero — real bouquet photo, identical framing to Gallery */}
      <div className="group relative flex-1 overflow-hidden rounded-[18px] bg-bg-warm corner-sparkles shadow-[0_1px_2px_hsl(220_15%_20%/0.04),0_24px_50px_-26px_hsl(220_15%_20%/0.22)]">
        <span className="pointer-events-none absolute left-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-foreground/80 shadow-[0_2px_8px_-2px_hsl(220_15%_20%/0.18)] backdrop-blur">
          <Sparkles className="h-3 w-3 text-sage" strokeWidth={2.25} />
          {hasAnyPick ? "Your bouquet" : "Party-ready"}
        </span>
        <div className="aspect-square w-full overflow-hidden">
          {fallbackImage ? (
            <img
              src={fallbackImage}
              alt={productName}
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-foreground/30">No image</div>
          )}
        </div>
      </div>
    </div>
  );
}
