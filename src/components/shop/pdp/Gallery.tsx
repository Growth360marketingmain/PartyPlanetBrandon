import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { ProductImage } from "@/components/shop/ProductImage";

export const Gallery = ({ images, alt }: { images: string[]; alt: string }) => {
  const [active, setActive] = useState(0);
  const hasImages = images.length > 0;
  const safeImages = hasImages ? images : [""];
  // When the incoming images change (e.g. customer picks a different variant /
  // balloon option), snap back to the first image so the preview reflects
  // exactly what they just selected instead of a stale thumbnail.
  const firstImage = safeImages[0];
  useEffect(() => {
    setActive(0);
  }, [firstImage]);
  // Guard against an out-of-range index if the array shrinks.
  const activeIndex = Math.min(active, safeImages.length - 1);
  return (
    <div className="flex flex-col-reverse gap-4 sm:flex-row sm:gap-5">
      {safeImages.length > 1 && (
        <div className="flex shrink-0 gap-2.5 overflow-x-auto sm:flex-col sm:overflow-visible">
          {safeImages.map((src, i) => {
            const tilt = (i % 3) - 1; // -1, 0, 1 for a playful polaroid stagger
            const isActive = i === activeIndex;
            const restRotate = isActive ? 0 : tilt * 1.8;
            return (
              <button
                key={i}
                type="button"
                onClick={() => setActive(i)}
                style={{
                  ["--rest-rotate" as string]: `${restRotate}deg`,
                }}
                className={`group/thumb relative h-[76px] w-[76px] shrink-0 overflow-hidden rounded-[10px] bg-white p-1.5 shadow-[0_1px_2px_hsl(220_15%_20%/0.08),0_6px_14px_-8px_hsl(220_15%_20%/0.18)] transition-transform duration-300 ease-out will-change-transform [transform:rotate(var(--rest-rotate))] hover:[transform:rotate(0deg)_translateY(-2px)] motion-reduce:transition-none motion-reduce:transform-none motion-reduce:hover:transform-none ${
                  isActive
                    ? "ring-2 ring-sage ring-offset-2 ring-offset-background"
                    : "ring-1 ring-border-subtle hover:ring-foreground/40"
                }`}
                aria-label={`View image ${i + 1}`}
                aria-pressed={isActive}
              >
                <span className="block h-full w-full overflow-hidden rounded-[6px] bg-bg-warm">
                  <ProductImage src={src} alt="" size="thumb" imgClassName="h-full w-full object-contain p-1" />
                </span>
              </button>
            );
          })}
        </div>
      )}
      <div className="group relative flex-1 overflow-hidden rounded-[18px] bg-bg-warm corner-sparkles shadow-[0_1px_2px_hsl(220_15%_20%/0.04),0_24px_50px_-26px_hsl(220_15%_20%/0.22)]">
        {/* Sale / new chip */}
        <span className="pointer-events-none absolute left-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-foreground/80 shadow-[0_2px_8px_-2px_hsl(220_15%_20%/0.18)]">
          <Sparkles className="h-3 w-3 text-sage" strokeWidth={2.25} />
          Party-ready
        </span>
        {/* Image counter */}
        {safeImages.length > 1 && (
          <span className="pointer-events-none absolute bottom-4 right-4 z-10 rounded-full bg-foreground px-2.5 py-1 text-[11px] font-medium tabular-nums text-background">
            {activeIndex + 1} / {safeImages.length}
          </span>
        )}
        <div className="aspect-square w-full overflow-hidden bg-white p-6 sm:p-10">
          <ProductImage
            src={hasImages ? safeImages[activeIndex] : null}
            alt={alt}
            size="hero"
            imgClassName="h-full w-full object-contain transition-transform duration-500 ease-out will-change-transform group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        </div>
      </div>
    </div>
  );
};

export default Gallery;