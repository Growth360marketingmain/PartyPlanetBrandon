import { Sparkles } from "lucide-react";
import { useEffect, useRef } from "react";
import type { BouquetTemplate, FilledSlot } from "@/lib/bouquet-template";
import { assignSelectionToSlots } from "@/lib/bouquet-template";
import type { SteppedSelection } from "./SteppedBouquetBuilder";
import { proxifyImageUrl, imageFallbackUrl } from "@/lib/image-proxy";

// Cache loaded HTMLImageElements across renders.
const imageCache = new Map<string, Promise<HTMLImageElement>>();
/**
 * Load a balloon asset directly from the store's media host, falling back to
 * the free WordPress.com CDN mirror if the origin refuses the request. The
 * canvas is draw-only (no pixel reads), so images load without CORS.
 */
function loadImage(src: string): Promise<HTMLImageElement> {
  const direct = proxifyImageUrl(src) ?? src;
  const candidates = Array.from(
    new Set([direct, imageFallbackUrl(direct) ?? imageFallbackUrl(src)].filter(Boolean)),
  );
  const cacheKey = candidates[0];
  let p = imageCache.get(cacheKey);
  if (p) return p;
  p = (async () => {
    let lastError: unknown;
    for (const candidate of candidates) {
      try {
        return await new Promise<HTMLImageElement>((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = reject;
          img.src = candidate;
        });
      } catch (err) {
        lastError = err;
      }
    }
    throw lastError;
  })();
  imageCache.set(cacheKey, p);
  return p;
}

/**
 * Canvas-based bouquet compositor.
 * - Draws the back layer (strings/weight/shadow), then each picked balloon
 *   clipped by its per-slot ellipse mask, then optional front overlay.
 * - Empty slots draw nothing.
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
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const W = template.canvas_w;
    const H = template.canvas_h;
    // Hi-DPI internal buffer.
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    let cancelled = false;

    const draw = async () => {
      // Sort picks by z_index ascending so later items paint on top.
      const picks = filled
        .filter((f) => !!f.assetUrl)
        .sort((a, b) => a.slot.z_index - b.slot.z_index);

      const [base, overlay, ...assets] = await Promise.all([
        loadImage(template.base_image_url).catch(() => null),
        template.overlay_image_url
          ? loadImage(template.overlay_image_url).catch(() => null)
          : Promise.resolve(null),
        ...picks.map((p) => loadImage(p.assetUrl as string).catch(() => null)),
      ]);
      if (cancelled) return;

      ctx.clearRect(0, 0, W, H);

      // Back layer (object-contain into WxH).
      if (base) drawContain(ctx, base, 0, 0, W, H);

      // Picks
      picks.forEach((p, i) => {
        const img = assets[i];
        if (!img) return;
        const { slot } = p;
        const cx = slot.x;
        const cy = slot.y;
        const w = slot.w;
        const h = slot.h;

        ctx.save();
        // Move to slot center, rotate by mask rotation (mask follows balloon tilt).
        ctx.translate(cx, cy);
        ctx.rotate((slot.mask_rotation * Math.PI) / 180);

        // CSS ellipse(50% 50%) means radius = 50% of FULL width/height,
        // i.e. the ellipse fills the box at 50/50. Match that here.
        const rxx = (slot.mask_rx_pct / 100) * w;
        const ryy = (slot.mask_ry_pct / 100) * h;
        const cxOff = ((slot.mask_cx_pct - 50) / 100) * w;
        const cyOff = ((slot.mask_cy_pct - 50) / 100) * h;

        ctx.beginPath();
        ctx.ellipse(cxOff, cyOff, rxx, ryy, 0, 0, Math.PI * 2);
        ctx.clip();

        // Counter-rotate so the asset stays upright while mask is tilted,
        // then apply the asset's own rotation.
        ctx.rotate(((slot.rotation - slot.mask_rotation) * Math.PI) / 180);

        // object-cover the asset into the slot box.
        drawCover(ctx, img, -w / 2, -h / 2, w, h);
        ctx.restore();
      });

      // Front overlay
      if (overlay) drawContain(ctx, overlay, 0, 0, W, H);
    };

    draw();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    template.id,
    template.base_image_url,
    template.overlay_image_url,
    template.canvas_w,
    template.canvas_h,
    JSON.stringify(
      filled.map((f) => [f.slot.id, f.assetUrl, f.slot.z_index]),
    ),
  ]);

  return (
    <div className="group relative overflow-hidden rounded-[18px] bg-bg-warm corner-sparkles shadow-[0_1px_2px_hsl(220_15%_20%/0.04),0_24px_50px_-26px_hsl(220_15%_20%/0.22)]">
      <span className="pointer-events-none absolute left-4 top-4 z-30 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-foreground/80 shadow-[0_2px_8px_-2px_hsl(220_15%_20%/0.18)] backdrop-blur">
        <Sparkles className="h-3 w-3 text-sage" strokeWidth={2.25} />
        Live preview
      </span>
      <div className="relative w-full" style={{ aspectRatio: aspect }}>
        <canvas
          ref={canvasRef}
          aria-label={productName}
          className="absolute inset-0 h-full w-full"
          style={{ display: "block" }}
        />
      </div>
    </div>
  );
}

/* ----------------------------- helpers ----------------------------- */

function drawContain(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
) {
  const ir = img.width / img.height;
  const dr = dw / dh;
  let w = dw;
  let h = dh;
  if (ir > dr) {
    h = dw / ir;
  } else {
    w = dh * ir;
  }
  ctx.drawImage(img, dx + (dw - w) / 2, dy + (dh - h) / 2, w, h);
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
) {
  const ir = img.width / img.height;
  const dr = dw / dh;
  let sw = img.width;
  let sh = img.height;
  if (ir > dr) {
    // image wider than dest → crop sides
    sw = img.height * dr;
  } else {
    sh = img.width / dr;
  }
  const sx = (img.width - sw) / 2;
  const sy = (img.height - sh) / 2;
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}
