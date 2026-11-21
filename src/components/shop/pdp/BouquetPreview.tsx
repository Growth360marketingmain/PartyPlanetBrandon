import { useState } from "react";
import { Sparkles, CircleDot, Scale, Eye } from "lucide-react";
import type { SteppedSelection } from "./SteppedBouquetBuilder";
import { steppedLatexGroups } from "./SteppedBouquetBuilder";
import type { BouquetTemplate } from "@/lib/bouquet-template";
import BouquetTemplatePreview from "./BouquetTemplatePreview";
import BouquetStudioCanvas from "./BouquetStudioCanvas";
import type { BouquetRule } from "@/lib/bouquet-rules";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { proxifyImageUrl, imageFallbackUrl } from "@/lib/image-proxy";

/**
 * Hero preview + "Your picks" thumbnail rail.
 * - When `template` is provided, the hero is the live compositor.
 * - Otherwise, falls back to the static product photo.
 */
export default function BouquetPreview({
  selection,
  fallbackImage,
  productName,
  template,
  rule,
}: {
  rule?: BouquetRule | null;
  selection: SteppedSelection;
  fallbackImage: string | null;
  productName: string;
  template?: BouquetTemplate | null;
}) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const [view, setView] = useState<"design" | "photo">("design");
  const showDesign = !!rule && view === "design";
  const topper = selection.topper[0] ?? null;
  const latexGroups = steppedLatexGroups(selection);
  const weight = selection.weight[0] ?? null;
  const hasAnyPick = !!topper || selection.stars.length > 0 || latexGroups.length > 0 || !!weight;

  const slots: {
    key: string;
    label: string;
    icon: JSX.Element;
    item: { image: string | null; name: string } | null;
    badge?: string;
  }[] = [
    {
      key: "topper",
      label: "Topper",
      icon: <Sparkles className="h-3.5 w-3.5" />,
      item: topper ? { image: topper.image, name: topper.name } : null,
    },
    ...(latexGroups.length > 0
      ? latexGroups.map((g, i) => ({
          key: `latex-${g.item.id}-${i}`,
          label: "Latex",
          icon: <CircleDot className="h-3.5 w-3.5" />,
          item: { image: g.item.image, name: g.item.name },
          badge: g.count > 1 ? `×${g.count}` : undefined,
        }))
      : [
          {
            key: "latex-empty",
            label: "Latex",
            icon: <CircleDot className="h-3.5 w-3.5" />,
            item: null,
          },
        ]),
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
      <div className="-mx-1 flex shrink-0 gap-2.5 overflow-x-auto scroll-smooth snap-x snap-mandatory px-1 py-1 [scrollbar-width:thin] sm:mx-0 sm:flex-col sm:overflow-x-visible sm:overflow-y-auto sm:snap-y sm:max-h-[calc(100vh-7rem)] sm:px-1 sm:pr-2">
        {slots.map((slot) => {
          const filled = !!slot.item;
          return (
            <div
              key={slot.key}
              aria-label={slot.item?.name ?? `${slot.label} — not selected`}
              className={
                "group/thumb relative h-[76px] w-[76px] shrink-0 snap-start rounded-[10px] bg-white p-1.5 shadow-[0_1px_2px_hsl(220_15%_20%/0.08),0_6px_14px_-8px_hsl(220_15%_20%/0.18)] transition-transform duration-300 ease-out will-change-transform hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 " +
                (filled
                  ? "ring-2 ring-sage ring-offset-2 ring-offset-background"
                  : "ring-1 ring-border-subtle")
              }
            >
              <span className="relative block h-full w-full overflow-hidden rounded-[6px] bg-bg-warm">
                {slot.item?.image ? (
                  <img
                    src={proxifyImageUrl(slot.item.image)}
                    alt={slot.item.name}
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      const fallback = imageFallbackUrl(slot.item.image);
                      if (fallback && e.currentTarget.src !== fallback) {
                        e.currentTarget.src = fallback;
                      }
                    }}
                    className="h-full w-full object-cover animate-in fade-in zoom-in-95 duration-200 motion-reduce:animate-none"
                  />
                ) : (
                  <span className="flex h-full w-full items-center justify-center text-foreground/35">
                    {slot.icon}
                  </span>
                )}
              </span>
              {slot.badge && (
                <span className="pointer-events-none absolute -right-1 -top-1 rounded-full bg-foreground px-1.5 py-0.5 text-[9px] font-bold tabular-nums text-background shadow-sm ring-2 ring-background">
                  {slot.badge}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Hero: live compositor if template, otherwise static photo */}
      <div className="flex-1">
          <div className="group relative overflow-hidden rounded-[18px] bg-bg-warm corner-sparkles shadow-[0_1px_2px_hsl(220_15%_20%/0.04),0_24px_50px_-26px_hsl(220_15%_20%/0.22)]">
            <span className="pointer-events-none absolute left-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-foreground/80 shadow-[0_2px_8px_-2px_hsl(220_15%_20%/0.18)] backdrop-blur">
              <Sparkles className="h-3 w-3 text-sage" strokeWidth={2.25} />
              {hasAnyPick ? "Your bouquet" : "Party-ready"}
            </span>
            {template && hasAnyPick && !rule && (
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className="absolute right-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full bg-foreground/90 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-background shadow-[0_2px_8px_-2px_hsl(220_15%_20%/0.25)] backdrop-blur transition hover:bg-foreground"
              >
                <Eye className="h-3.5 w-3.5" strokeWidth={2.25} />
                Preview your picks
              </button>
            )}
            {rule && (
              <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 rounded-full bg-background/95 p-1 text-[11px] font-bold uppercase tracking-[0.12em] shadow-[0_2px_8px_-2px_hsl(220_15%_20%/0.18)]" role="tablist" aria-label="Preview type">
                {(["design", "photo"] as const).map((v) => (
                  <button key={v} type="button" role="tab" aria-selected={view === v} onClick={() => setView(v)}
                    className={"whitespace-nowrap rounded-full px-3 py-1.5 transition " + (view === v ? "bg-foreground text-background" : "text-foreground/70 hover:text-foreground")}>
                    {v === "design" ? "Your design" : "Example photo"}
                  </button>
                ))}
              </div>
            )}
            <div className={(showDesign ? "aspect-[4/5] sm:aspect-square" : "aspect-square") + " w-full overflow-hidden"}>
              {showDesign ? (
                <div className="flex h-full w-full flex-col items-center justify-center px-3 pb-[4rem] pt-11 sm:px-8 sm:pb-[4.25rem] sm:pt-12">
                  <BouquetStudioCanvas rule={rule!} selection={selection} floor={/\bfloor\b/i.test(productName ?? "")} />
                </div>
              ) : fallbackImage ? (
                <img
                  src={proxifyImageUrl(fallbackImage)}
                  alt={productName}
                  loading="lazy"
                  decoding="async"
                  onError={(e) => {
                    const fallback = imageFallbackUrl(fallbackImage);
                    if (fallback && e.currentTarget.src !== fallback) {
                      e.currentTarget.src = fallback;
                    }
                  }}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-foreground/30">No image</div>
              )}
            </div>
          </div>
          {showDesign && (
            <p className="mt-2.5 text-center text-[11.5px] text-foreground/55">
              Illustration of your picks. Every bouquet is hand-tied in our Brandon shop, so the real one may vary slightly.
            </p>
          )}
      </div>

      {template && (
        <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
          <DialogContent className="max-w-3xl p-0 overflow-hidden bg-bg-warm">
            <DialogTitle className="sr-only">Your bouquet preview</DialogTitle>
            <div className="p-4 sm:p-6">
              <BouquetTemplatePreview
                template={template}
                selection={selection}
                productName={productName}
              />
              <p className="mt-3 text-center text-[12px] text-foreground/70">
                A close approximation — your real bouquet is hand-tied and may vary slightly.
              </p>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
