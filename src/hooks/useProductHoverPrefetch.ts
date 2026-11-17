import { useCallback, useEffect, useRef } from "react";
import { prefetchProductBySlug } from "@/lib/woo";

/** How long a desktop pointer must rest on a card before its page is fetched. */
export const HOVER_INTENT_MS = 250;

/**
 * Warms a product page only when a desktop shopper clearly lingers on its card
 * (or tabs onto it). Sweeping the mouse across a grid, scrolling, and taps on
 * phones fetch nothing ahead of time.
 */
export function useProductHoverPrefetch(slug: string | undefined) {
  const timer = useRef<number | null>(null);
  const cancel = useCallback(() => {
    if (timer.current !== null) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
  }, []);
  const start = useCallback(() => {
    if (!slug || timer.current !== null) return;
    if (typeof window !== "undefined" && window.matchMedia && !window.matchMedia("(hover: hover)").matches) return;
    timer.current = window.setTimeout(() => {
      timer.current = null;
      prefetchProductBySlug(slug);
    }, HOVER_INTENT_MS);
  }, [slug]);
  useEffect(() => cancel, [cancel]);
  return { onMouseEnter: start, onMouseLeave: cancel, onFocus: start, onBlur: cancel };
}
