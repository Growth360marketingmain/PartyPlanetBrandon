import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type TouchEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductImage } from "@/components/shop/ProductImage";
import "./Gallery.css";

/**
 * Contained product gallery. The main frame is capped in height (about 500px
 * on desktop) and always shows the whole photo with object-contain, so small
 * accessories and tall costumes read the same way. Thumbnails sit underneath.
 *
 * - Desktop: hover the image to zoom where the pointer is.
 * - Touch: swipe left/right to change photos.
 * - Keyboard: arrow keys switch photos when the gallery is focused.
 */
export const Gallery = ({ images, alt }: { images: string[]; alt: string }) => {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const touchStart = useRef<number | null>(null);
  const hasImages = images.length > 0;
  const safeImages = hasImages ? images : [""];
  const count = safeImages.length;

  // Snap back to the first photo when the shopper picks another option.
  const firstImage = safeImages[0];
  useEffect(() => {
    setActive(0);
  }, [firstImage]);

  const activeIndex = Math.min(active, count - 1);
  const go = useCallback(
    (delta: number) => {
      setZoom(null);
      setActive((i) => (Math.min(i, count - 1) + delta + count) % count);
    },
    [count],
  );

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (count < 2) return;
    if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !hasImages) return;
    const r = e.currentTarget.getBoundingClientRect();
    setZoom({
      x: Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100)),
      y: Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100)),
    });
  };

  const onTouchStart = (e: TouchEvent) => {
    touchStart.current = e.touches[0]?.clientX ?? null;
  };
  const onTouchEnd = (e: TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (start == null || count < 2) return;
    const dx = (e.changedTouches[0]?.clientX ?? start) - start;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
  };

  return (
    <div className="flex flex-col gap-3 lg:flex-row-reverse lg:gap-4">
      <div
        role="group"
        aria-roledescription="carousel"
        aria-label={`${alt} photos`}
        tabIndex={count > 1 ? 0 : -1}
        onKeyDown={onKeyDown}
        className="group/gallery relative min-w-0 flex-1 overflow-hidden rounded-2xl bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div
          className={`pdp-gallery-frame relative h-[clamp(280px,78vw,420px)] w-full sm:h-[440px] lg:h-[min(620px,calc(100dvh-var(--header-height,180px)-60px))] lg:min-h-[420px] ${hasImages ? "lg:cursor-zoom-in" : ""} ${zoom ? "is-zoomed" : ""}`}
          style={zoom ? ({ "--zoom-x": `${zoom.x}%`, "--zoom-y": `${zoom.y}%` } as CSSProperties) : undefined}
          onPointerMove={onPointerMove}
          onPointerLeave={() => setZoom(null)}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <ProductImage
            key={safeImages[activeIndex]}
            src={hasImages ? safeImages[activeIndex] : null}
            alt={alt}
            size="hero"
            loading="eager"
            fetchPriority="high"
            imgClassName="pdp-gallery-img h-full w-full object-contain p-5 sm:p-8"
          />
        </div>

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-border-subtle bg-background/90 text-foreground opacity-0 transition-opacity duration-200 hover:bg-background focus-visible:opacity-100 group-hover/gallery:opacity-100 sm:flex"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-border-subtle bg-background/90 text-foreground opacity-0 transition-opacity duration-200 hover:bg-background focus-visible:opacity-100 group-hover/gallery:opacity-100 sm:flex"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <span className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-background/90 px-2 py-0.5 text-[11px] font-medium tabular-nums text-muted-foreground ring-1 ring-border-subtle">
              {activeIndex + 1} / {count}
            </span>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1 lg:w-[84px] lg:shrink-0 lg:flex-col lg:overflow-visible lg:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {safeImages.map((src, i) => {
            const isActive = i === activeIndex;
            return (
              <button
                key={`${src}-${i}`}
                type="button"
                onClick={() => { setZoom(null); setActive(i); }}
                aria-label={`View photo ${i + 1} of ${count}`}
                aria-current={isActive}
                className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border bg-muted/50 lg:h-[84px] lg:w-[84px] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  isActive ? "border-foreground" : "border-border-subtle hover:border-foreground/40"
                }`}
              >
                <ProductImage src={src} alt="" size="thumb" imgClassName="h-full w-full object-contain p-1.5" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Gallery;
