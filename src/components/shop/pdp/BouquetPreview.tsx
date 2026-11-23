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
    <div className="flex flex-col-reverse gap-3">
      {/* Pick strip — mirrors the gallery thumbnail row */}
      <div className="flex shrink-0 gap-2 overflow-x-auto px-0.5 py-0.5 [scrollbar-width:none]">
        {slots.map((slot) => {
          const filled = !!slot.item;
          return (
            <div
              key={slot.key}
              aria-label={slot.item?.name ?? `${slot.label} — not selected`}
              className={
                "relative h-16 w-16 shrink-0 rounded-md border bg-background p-1 transition-colors " +
                (filled ? "border-foreground" : "border-border-subtle")
              }
            >
              <span className="relative block h-full w-full overflow-hidden rounded-[4px] bg-background">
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
                    className="h-full w-full object-contain animate-in fade-in duration-200 motion-reduce:animate-none"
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
          <div className="relative overflow-hidden rounded-md border border-border-subtle bg-background">
            {template && hasAnyPick && !rule && (
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className="absolute right-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-[12px] font-medium text-background transition-opacity hover:opacity-90"
              >
                <Eye className="h-3.5 w-3.5" strokeWidth={2.25} />
                Preview your picks
              </button>
            )}
            {rule && (
              <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 rounded-md border border-border-subtle bg-background p-0.5 text-[12px] font-medium" role="tablist" aria-label="Preview type">
                {(["design", "photo"] as const).map((v) => (
                  <button key={v} type="button" role="tab" aria-selected={view === v} onClick={() => setView(v)}
                    className={"whitespace-nowrap rounded-[4px] px-3 py-1.5 transition-colors " + (view === v ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground")}>
                    {v === "design" ? "Your design" : "Example photo"}
                  </button>
                ))}
              </div>
            )}
            <div className="h-[min(110vw,480px)] w-full overflow-hidden sm:h-[min(56vh,500px)]">
              {showDesign ? (
                <div className="flex h-full w-full flex-col items-center justify-center px-3 pb-14 pt-6 sm:px-8">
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
                  className="h-full w-full object-contain p-4"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-foreground/30">No image</div>
              )}
            </div>
          </div>
          {showDesign && (
            <p className="mt-2 text-center text-[12px] text-muted-foreground">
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
