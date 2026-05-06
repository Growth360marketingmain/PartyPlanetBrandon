import { Sparkles } from "lucide-react";
import type { BouquetTemplate, FilledSlot } from "@/lib/bouquet-template";
import { assignSelectionToSlots } from "@/lib/bouquet-template";
import type { SteppedSelection } from "./SteppedBouquetBuilder";

/**
 * Reusable, DB-driven bouquet compositor.
 * - Renders the template's base image at canvas aspect ratio.
 * - Overlays each filled slot's asset, clipped by its per-slot ellipse mask.
 * - Empty slots render nothing — no skeleton, no outline.
 * - Optionally renders a front overlay (highlights/shadows) over the picks.
 */
export default function BouquetTemplatePreview({
  template,
  selection,
  productName,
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
        {/* Back layer: strings, knot, weight, ground shadow */}
        <img
          src={template.base_image_url}
          alt={productName}
          className="absolute inset-0 h-full w-full object-contain"
          draggable={false}
        />

        {/* Slot overlays — only rendered when picked */}
        {filled.map(({ slot, assetUrl, assetName }) => {
          if (!assetUrl) return null;
          const leftPct = (slot.x / template.canvas_w) * 100;
          const topPct = (slot.y / template.canvas_h) * 100;
          const widthPct = (slot.w / template.canvas_w) * 100;
          const heightPct = (slot.h / template.canvas_h) * 100;
          const wrapperTransform = `translate(-50%, -50%) rotate(${slot.mask_rotation}deg)`;
          // Counter-rotate the inner asset so it stays upright while the
          // mask itself follows the natural balloon tilt.
          const innerTransform = `rotate(${slot.rotation - slot.mask_rotation}deg)`;
          // Tight ellipse mask — no skeleton, no white halo.
          const clipPath = `ellipse(${slot.mask_rx_pct}% ${slot.mask_ry_pct}% at ${slot.mask_cx_pct}% ${slot.mask_cy_pct}%)`;
          return (
            <div
              key={slot.id}
              className="absolute pointer-events-none animate-in fade-in zoom-in-95 duration-200"
              style={{
                left: `${leftPct}%`,
                top: `${topPct}%`,
                width: `${widthPct}%`,
                height: `${heightPct}%`,
                transform: wrapperTransform,
                zIndex: slot.z_index,
                clipPath,
                WebkitClipPath: clipPath,
                overflow: "hidden",
              }}
            >
              <img
                src={assetUrl}
                alt={assetName}
                draggable={false}
                className="absolute inset-0 h-full w-full select-none"
                style={{
                  objectFit: "cover",
                  transform: innerTransform,
                  transformOrigin: "center",
                }}
              />
            </div>
          );
        })}

        {/* Front overlay: highlights/shadows that paint on top of picks */}
        {template.overlay_image_url && (
          <img
            src={template.overlay_image_url}
            alt=""
            aria-hidden
            draggable={false}
            className="pointer-events-none absolute inset-0 h-full w-full object-contain"
            style={{ zIndex: 25 }}
          />
        )}
      </div>
    </div>
  );
}
