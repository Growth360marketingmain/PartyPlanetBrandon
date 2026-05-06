import { Sparkles } from "lucide-react";
import type { BouquetTemplate, ClipShape, FilledSlot } from "@/lib/bouquet-template";
import { assignSelectionToSlots } from "@/lib/bouquet-template";
import type { SteppedSelection } from "./SteppedBouquetBuilder";

function clipPathFor(shape: ClipShape): string | undefined {
  switch (shape) {
    case "circle":
      // Inset slightly to chop the white anti-aliased rim of source PNGs.
      return "circle(48% at 50% 50%)";
    case "ellipse":
      return "ellipse(48% 48% at 50% 50%)";
    default:
      return undefined;
  }
}

/**
 * Reusable, DB-driven bouquet compositor.
 * - Renders the template's base image at canvas aspect ratio.
 * - Overlays each filled slot's asset at its (x, y, w, h, rotation, z-index).
 * - Coordinates are stored in canvas units and converted to %.
 */
export default function BouquetTemplatePreview({
  template,
  selection,
  productName,
  showEmptySlotHints = true,
}: {
  template: BouquetTemplate;
  selection: SteppedSelection;
  productName: string;
  showEmptySlotHints?: boolean;
}) {
  const filled: FilledSlot[] = assignSelectionToSlots(template, selection);
  const aspect = `${template.canvas_w} / ${template.canvas_h}`;

  return (
    <div className="group relative overflow-hidden rounded-[18px] bg-bg-warm corner-sparkles shadow-[0_1px_2px_hsl(220_15%_20%/0.04),0_24px_50px_-26px_hsl(220_15%_20%/0.22)]">
      <span className="pointer-events-none absolute left-4 top-4 z-30 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-foreground/80 shadow-[0_2px_8px_-2px_hsl(220_15%_20%/0.18)] backdrop-blur">
        <Sparkles className="h-3 w-3 text-sage" strokeWidth={2.25} />
        Live preview
      </span>
      <div className="relative w-full" style={{ aspectRatio: aspect }}>
        {/* Base bouquet image (shape + strings) — fixed structure */}
        <img
          src={template.base_image_url}
          alt={productName}
          className="absolute inset-0 h-full w-full object-contain"
          draggable={false}
        />

        {/* Slot overlays */}
        {filled.map(({ slot, assetUrl, assetName }) => {
          const leftPct = (slot.x / template.canvas_w) * 100;
          const topPct = (slot.y / template.canvas_h) * 100;
          const widthPct = (slot.w / template.canvas_w) * 100;
          const heightPct = (slot.h / template.canvas_h) * 100;
          const transform = `translate(-50%, -50%) rotate(${slot.rotation}deg)`;
          const clipPath = clipPathFor(slot.clip_shape);

          if (!assetUrl) {
            if (!showEmptySlotHints) return null;
            return (
              <div
                key={slot.id}
                aria-hidden
                className="pointer-events-none absolute rounded-full border border-dashed border-foreground/15"
                style={{
                  left: `${leftPct}%`,
                  top: `${topPct}%`,
                  width: `${widthPct}%`,
                  height: `${heightPct}%`,
                  transform,
                  zIndex: slot.z_index,
                }}
              />
            );
          }

          return (
            <img
              key={slot.id}
              src={assetUrl}
              alt={assetName}
              draggable={false}
              className="absolute select-none animate-in fade-in zoom-in-95 duration-200"
              style={{
                left: `${leftPct}%`,
                top: `${topPct}%`,
                width: `${widthPct}%`,
                height: `${heightPct}%`,
                transform,
                zIndex: slot.z_index,
                clipPath,
                WebkitClipPath: clipPath,
                objectFit: clipPath ? "cover" : "contain",
                mixBlendMode: clipPath ? "multiply" : undefined,
                // Hard-edged mask: redundant with clip-path but kills sub-pixel
                // halos in browsers that anti-alias clip-path edges differently.
                ...(clipPath
                  ? {
                      WebkitMaskImage:
                        "radial-gradient(circle at 50% 50%, #000 47.5%, transparent 48.5%)",
                      maskImage:
                        "radial-gradient(circle at 50% 50%, #000 47.5%, transparent 48.5%)",
                    }
                  : {}),
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
