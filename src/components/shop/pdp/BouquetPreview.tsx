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

  return (
    <div className="space-y-3">
      {/* Hero — real product photo */}
      <div className="relative aspect-square w-full overflow-hidden rounded-3xl border border-border-subtle bg-[linear-gradient(180deg,hsl(var(--cream)/0.35),hsl(var(--background)))]">
        {fallbackImage ? (
          <img
            src={fallbackImage}
            alt={productName}
            className="absolute inset-0 h-full w-full object-contain p-4"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-foreground/30">No image</div>
        )}
      </div>

      {/* Your picks — live thumbnails */}
      <div className="rounded-2xl border border-border-subtle bg-background p-3.5 shadow-[0_1px_0_hsl(var(--foreground)/0.04)]">
        <div className="mb-2.5 flex items-center justify-between">
          <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-foreground/55">
            Your picks
          </p>
          {!hasAnyPick && (
            <p className="text-[11px] text-foreground/45">Start choosing below →</p>
          )}
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          <PickSlot
            icon={<Sparkles className="h-3.5 w-3.5" />}
            label="Topper"
            item={topper ? { image: topper.image, name: topper.name } : null}
          />
          <PickSlot
            icon={<CircleDot className="h-3.5 w-3.5" />}
            label="Latex"
            item={latexGroups[0] ? { image: latexGroups[0].image, name: latexGroups[0].name } : null}
            badge={selection.latex.length > 0 ? `×${selection.latex.length}` : undefined}
            extras={latexGroups.slice(1).map((g) => ({ image: g.image, name: g.name }))}
          />
          <PickSlot
            icon={<Scale className="h-3.5 w-3.5" />}
            label="Weight"
            item={weight ? { image: weight.image, name: weight.name } : null}
          />
        </div>
      </div>
    </div>
  );
}

function PickSlot({
  icon,
  label,
  item,
  badge,
  extras,
}: {
  icon: React.ReactNode;
  label: string;
  item: { image: string | null; name: string } | null;
  badge?: string;
  extras?: { image: string | null; name: string }[];
}) {
  return (
    <div className="relative">
      <div
        className={
          "relative aspect-square w-full overflow-hidden rounded-xl border bg-background transition-all " +
          (item
            ? "border-foreground/20 shadow-[0_2px_8px_-4px_hsl(var(--foreground)/0.18)]"
            : "border-dashed border-border-subtle")
        }
        title={item?.name ?? label}
      >
        {item?.image ? (
          <img
            src={item.image}
            alt={item.name}
            className="absolute inset-0 h-full w-full object-contain p-2 animate-in fade-in zoom-in-95 duration-200"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-foreground/40">
            {icon}
            <span className="text-[9.5px] font-semibold uppercase tracking-[0.16em]">{label}</span>
          </div>
        )}
        {badge && (
          <span className="absolute right-1.5 top-1.5 rounded-full bg-foreground px-1.5 py-0.5 text-[9.5px] font-bold tabular-nums text-background shadow-sm">
            {badge}
          </span>
        )}
        {extras && extras.length > 0 && (
          <div className="absolute bottom-1.5 left-1.5 flex -space-x-1">
            {extras.slice(0, 3).map((e, i) => (
              <div
                key={i}
                className="h-5 w-5 overflow-hidden rounded-full border border-background bg-background ring-1 ring-foreground/10"
              >
                {e.image && (
                  <img src={e.image} alt={e.name} className="h-full w-full object-contain p-0.5" />
                )}
              </div>
            ))}
            {extras.length > 3 && (
              <span className="ml-1 self-end text-[9.5px] font-bold text-foreground/60">
                +{extras.length - 3}
              </span>
            )}
          </div>
        )}
      </div>
      <p className="mt-1 truncate text-center text-[10.5px] font-medium text-foreground/65" title={item?.name}>
        {item?.name ?? label}
      </p>
    </div>
  );
}