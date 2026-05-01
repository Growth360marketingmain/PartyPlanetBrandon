import { useState } from "react";

export const Gallery = ({ images, alt }: { images: string[]; alt: string }) => {
  const [active, setActive] = useState(0);
  const safeImages = images.length > 0 ? images : ["/placeholder.svg"];
  return (
    <div className="flex flex-col-reverse gap-4 sm:flex-row sm:gap-5">
      {safeImages.length > 1 && (
        <div className="flex shrink-0 gap-2.5 overflow-x-auto sm:flex-col sm:overflow-visible">
          {safeImages.map((src, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActive(i)}
              className={`h-[72px] w-[72px] shrink-0 overflow-hidden rounded-[6px] bg-bg-warm transition-all ${
                i === active
                  ? "ring-2 ring-foreground/85 ring-offset-2 ring-offset-background"
                  : "ring-1 ring-border-subtle hover:ring-foreground/30"
              }`}
              aria-label={`View image ${i + 1}`}
            >
              <img src={src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
      <div className="relative flex-1 overflow-hidden rounded-[6px] bg-bg-warm">
        <div className="aspect-square w-full">
          <img
            src={safeImages[active]}
            alt={alt}
            className="h-full w-full object-cover transition-opacity duration-300"
          />
        </div>
      </div>
    </div>
  );
};

export default Gallery;