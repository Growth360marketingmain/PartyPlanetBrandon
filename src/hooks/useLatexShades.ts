import { useEffect, useMemo, useState } from "react";
import type { SlotItem } from "@/lib/bouquet-slots";
import { dominantColor, familyLatexShade, latexFinish, pickLatexShade, resolveLatexShade, type LatexShade } from "@/lib/latex-shades";
import { photonUrl } from "@/lib/image-proxy";

/** Photo samples are shared across renders and bouquets for the session. */
const sampled = new Map<string, LatexShade | null>();
const pending = new Map<string, { started: number; job: Promise<LatexShade | null> }>();
/** How long a new pick waits for its photo colour before showing the name-based colour. */
const SAMPLE_WAIT_MS = 700;

function sampleFromPhoto(item: SlotItem): Promise<LatexShade | null> {
  const existing = pending.get(item.id);
  if (existing) return existing.job;
  const src = photonUrl(item.image, 64);
  if (!src || typeof document === "undefined") {
    sampled.set(item.id, null);
    return Promise.resolve(null);
  }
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
  pending.set(item.id, { started: Date.now(), job });
  return job;
}

/**
 * Colour for each picked latex balloon, matching the product photo the shopper
 * chose (see pickLatexShade). Items whose photo is still loading are left out
 * briefly so a balloon never flashes one colour and then another.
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
    const timers: number[] = [];
    for (const it of unique) {
      if (sampled.has(it.id)) continue;
      void sampleFromPhoto(it).then(() => alive && bump((n) => n + 1));
      timers.push(window.setTimeout(() => alive && bump((n) => n + 1), SAMPLE_WAIT_MS));
    }
    return () => {
      alive = false;
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [unique]);

  const out = new Map<string, LatexShade>();
  for (const it of unique) {
    const named = resolveLatexShade(it);
    if (!sampled.has(it.id)) {
      const wait = pending.get(it.id);
      if (wait && Date.now() - wait.started < SAMPLE_WAIT_MS) continue;
    }
    out.set(it.id, pickLatexShade(named, sampled.get(it.id) ?? null) ?? familyLatexShade(it));
  }
  return out;
}
