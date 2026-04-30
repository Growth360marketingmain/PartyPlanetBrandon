import { useState } from "react";

export const Gallery = ({ images, alt }: { images: string[]; alt: string }) => {
  const [active, setActive] = useState(0);
  const safeImages = images.length > 0 ? images : ["/placeholder.svg"];
  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row">
      {safeImages.length > 1 && (
        <div className="flex shrink-0 gap-2 overflow-x-auto sm:flex-col sm:overflow-visible">
          {safeImages.map((src, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActive(i)}
              className={`h-16 w-16 shrink-0 overflow-hidden rounded-md border bg-white p-1 transition-all ${
                i === active
                  ? "border-sage ring-2 ring-sage/30"
                  : "border-header-border hover:border-foreground/30"
              }`}
              aria-label={`View image ${i + 1}`}
            >
              <img src={src} alt="" className="h-full w-full object-contain" />
            </button>
          ))}
        </div>
      )}
      <div className="relative flex-1 overflow-hidden rounded-[14px] bg-white ring-1 ring-black/[0.06] shadow-[0_2px_8px_-2px_rgba(0,0,0,0.06),0_8px_20px_-12px_rgba(0,0,0,0.12)]">
        <div className="aspect-square w-full">
          <img
            src={safeImages[active]}
            alt={alt}
            className="h-full w-full object-contain p-6 transition-opacity duration-300"
          />
        </div>
      </div>
    </div>
  );
};

export default Gallery;