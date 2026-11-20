import { useEffect, useMemo, useState } from "react";
import type { SlotItem } from "@/lib/bouquet-slots";
import { dominantColor, familyLatexShade, latexFinish, resolveLatexShade, type LatexShade } from "@/lib/latex-shades";
import { photonUrl } from "@/lib/image-proxy";

/** Photo samples are shared across renders and bouquets for the session. */
const sampled = new Map<string, LatexShade | null>();
const pending = new Map<string, Promise<LatexShade | null>>();

function sampleFromPhoto(item: SlotItem): Promise<LatexShade | null> {
  const src = photonUrl(item.image, 64);
  if (!src || typeof document === "undefined") return Promise.resolve(null);
  const existing = pending.get(item.id);
  if (existing) return existing;
  const job = new Promise<LatexShade | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => {
      try {
        const size = 48;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) return resolve(null);
        ctx.drawImage(img, 0, 0, size, size);
        const hsl = dominantColor(ctx.getImageData(0, 0, size, size).data);
        resolve(hsl ? { h: hsl[0], s: hsl[1], l: hsl[2], finish: latexFinish(item.name) } : null);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  }).then((shade) => {
    sampled.set(item.id, shade);
    pending.delete(item.id);
    return shade;
  });
  pending.set(item.id, job);
  return job;
}

/**
 * True-to-life colour for each picked latex balloon: shade library first,
 * then a sample of the product photo, then the broad colour family.
 */
export function useLatexShades(items: SlotItem[]): Map<string, LatexShade> {
  const unique = useMemo(() => {
    const m = new Map<string, SlotItem>();
    for (const it of items) if (it && !m.has(it.id)) m.set(it.id, it);
    return [...m.values()];
  }, [items]);
  const [, bump] = useState(0);

  useEffect(() => {
    let alive = true;
    for (const it of unique) {
      if (resolveLatexShade(it) || sampled.has(it.id)) continue;
      void sampleFromPhoto(it).then(() => alive && bump((n) => n + 1));
    }
    return () => {
      alive = false;
    };
  }, [unique]);

  const out = new Map<string, LatexShade>();
  for (const it of unique) {
    out.set(it.id, resolveLatexShade(it) ?? sampled.get(it.id) ?? familyLatexShade(it));
  }
  return out;
}
