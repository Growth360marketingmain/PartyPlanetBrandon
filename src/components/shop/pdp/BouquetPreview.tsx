import { Sparkles, CircleDot, Scale } from "lucide-react";
import type { SteppedSelection } from "./SteppedBouquetBuilder";

/**
 * Visual preview of the bouquet under construction. Stacks the chosen
 * topper, latex balloons, and weight so the customer can see exactly
 * what's going into their bouquet as they pick.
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

  // Group latex picks by id with counts (deterministic order = pick order)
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

  const isEmpty = !topper && latexGroups.length === 0 && !weight;

  if (isEmpty) {
    return (
      <div className="relative aspect-square w-full overflow-hidden rounded-3xl border border-border-subtle bg-[linear-gradient(180deg,hsl(var(--cream)/0.4),hsl(var(--background)))]">
        {fallbackImage && (
          <img
            src={fallbackImage}
            alt={productName}
            className="absolute inset-0 h-full w-full object-contain p-6 opacity-90"
          />
        )}
        <div className="absolute inset-x-0 bottom-0 bg-[linear-gradient(180deg,transparent,hsl(var(--background)/0.95))] p-5 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-foreground/55">
            Live preview
          </p>
          <p className="mt-1 text-[13px] text-foreground/70">
            Start picking — your bouquet builds here in real time.
          </p>
        </div>
      </div>
    );
  }

  // Render the bouquet as a vertical stack: topper on top, latex cluster
  // in the middle, weight at the bottom — connected by a subtle string.
  return (
    <div className="relative aspect-square w-full overflow-hidden rounded-3xl border border-border-subtle bg-[radial-gradient(ellipse_at_top,hsl(var(--cream)/0.55),hsl(var(--background)))] shadow-[0_2px_24px_-12px_hsl(var(--foreground)/0.18)]">
      {/* String connecting balloons → weight */}
      <div
        aria-hidden
        className="absolute left-1/2 top-[18%] h-[60%] w-px -translate-x-1/2 bg-[linear-gradient(180deg,transparent,hsl(var(--foreground)/0.18),transparent)]"
      />

      <div className="relative flex h-full flex-col items-center justify-between p-6">
        {/* Topper */}
        <div className="flex h-[34%] w-full items-end justify-center">
          {topper ? (
            <PreviewBubble
              src={topper.image}
              label={topper.name}
              size="lg"
              tone="topper"
            />
          ) : (
            <PlaceholderBubble icon={<Sparkles className="h-4 w-4" />} label="Topper" size="lg" />
          )}
        </div>

        {/* Latex cluster */}
        <div className="flex h-[34%] w-full items-center justify-center">
          {latexGroups.length > 0 ? (
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {latexGroups.flatMap((g) =>
                Array.from({ length: g.count }).map((_, i) => (
                  <PreviewBubble
                    key={`${g.id}-${i}`}
                    src={g.image}
                    label={g.name}
                    size="sm"
                    tone="latex"
                  />
                )),
              )}
            </div>
          ) : (
            <PlaceholderBubble icon={<CircleDot className="h-4 w-4" />} label="Latex" size="md" />
          )}
        </div>

        {/* Weight */}
        <div className="flex h-[24%] w-full items-start justify-center">
          {weight ? (
            <PreviewBubble
              src={weight.image}
              label={weight.name}
              size="md"
              tone="weight"
              shape="square"
            />
          ) : (
            <PlaceholderBubble
              icon={<Scale className="h-4 w-4" />}
              label="Weight"
              size="md"
              shape="square"
            />
          )}
        </div>
      </div>

      <div className="pointer-events-none absolute left-3 top-3 rounded-full border border-foreground/10 bg-background/85 px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.18em] text-foreground/65 backdrop-blur">
        Live preview
      </div>
    </div>
  );
}

function PreviewBubble({
  src,
  label,
  size,
  tone,
  shape = "circle",
}: {
  src: string | null;
  label: string;
  size: "sm" | "md" | "lg";
  tone: "topper" | "latex" | "weight";
  shape?: "circle" | "square";
}) {
  const dim = size === "lg" ? "h-32 w-32 sm:h-40 sm:w-40" : size === "md" ? "h-20 w-20 sm:h-24 sm:w-24" : "h-12 w-12 sm:h-14 sm:w-14";
  const radius = shape === "square" ? "rounded-2xl" : "rounded-full";
  const ring =
    tone === "topper"
      ? "ring-1 ring-foreground/10 shadow-[0_10px_28px_-12px_hsl(var(--foreground)/0.35)]"
      : tone === "latex"
        ? "ring-1 ring-foreground/10 shadow-[0_4px_12px_-6px_hsl(var(--foreground)/0.25)]"
        : "ring-1 ring-foreground/10 shadow-[0_6px_16px_-8px_hsl(var(--foreground)/0.3)]";
  return (
    <div
      className={`${dim} ${radius} ${ring} relative overflow-hidden bg-background transition-transform duration-300 ease-out animate-in fade-in zoom-in-95`}
      title={label}
    >
      {src ? (
        <img src={src} alt={label} className="h-full w-full object-contain p-1.5" />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-foreground/40">·</div>
      )}
    </div>
  );
}

function PlaceholderBubble({
  icon,
  label,
  size,
  shape = "circle",
}: {
  icon: React.ReactNode;
  label: string;
  size: "sm" | "md" | "lg";
  shape?: "circle" | "square";
}) {
  const dim = size === "lg" ? "h-32 w-32 sm:h-40 sm:w-40" : size === "md" ? "h-20 w-20 sm:h-24 sm:w-24" : "h-12 w-12 sm:h-14 sm:w-14";
  const radius = shape === "square" ? "rounded-2xl" : "rounded-full";
  return (
    <div
      className={`${dim} ${radius} flex flex-col items-center justify-center border-2 border-dashed border-border-subtle bg-cream/30 text-foreground/40`}
    >
      {icon}
      <span className="mt-1 text-[9.5px] font-semibold uppercase tracking-[0.16em]">{label}</span>
    </div>
  );
}