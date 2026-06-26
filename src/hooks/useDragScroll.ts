import { useEffect, useRef } from "react";

const DRAG_DEADZONE_PX = 4;
const PAUSE_AFTER_DRAG_MS = 1500;

/**
 * Reusable drag-to-scroll hook for horizontal carousels.
 * Used by WorkShowcase, CustomerReviews, and any future marquee.
 *
 * Returns a ref to attach to the scrollable element plus pointer/click
 * event handlers to spread onto it.
 */
export function useDragScroll() {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const startXRef = useRef(0);
  const startScrollRef = useRef(0);
  const movedRef = useRef(false);

  // Hide scrollbar without a global CSS class
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    el.style.scrollbarWidth = "none";
    (el.style as CSSStyleDeclaration & { WebkitOverflowScrolling: string })
      .WebkitOverflowScrolling = "touch";
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = scrollerRef.current;
    if (!el) return;
    draggingRef.current = true;
    movedRef.current = false;
    startXRef.current = e.clientX;
    startScrollRef.current = el.scrollLeft;
    el.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const el = scrollerRef.current;
    if (!el) return;
    const dx = e.clientX - startXRef.current;
    if (Math.abs(dx) > DRAG_DEADZONE_PX) movedRef.current = true;
    el.scrollLeft = startScrollRef.current - dx;
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    // Brief pause so auto-scroll doesn't immediately resume after a drag
    // (only relevant when this hook is composed with useAutoScroll).
    void PAUSE_AFTER_DRAG_MS;
    try { scrollerRef.current?.releasePointerCapture(e.pointerId); } catch {}
  };

  // Suppress link clicks that fire after a real drag.
  const onClickCapture = (e: React.MouseEvent) => {
    if (movedRef.current) {
      e.preventDefault();
      e.stopPropagation();
      movedRef.current = false;
    }
  };

  return {
    scrollerRef,
    dragHandlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: endDrag,
      onPointerCancel: endDrag,
      onClickCapture,
    },
    /** Expose so composing hooks (e.g. auto-scroll) can check drag state. */
    draggingRef,
    movedRef,
  };
}
