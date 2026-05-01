import { useState } from "react";
import { Heart } from "lucide-react";

export const Gallery = ({
  images,
  alt,
  showWishlist = true,
}: {
  images: string[];
  alt: string;
  showWishlist?: boolean;
}) => {
  const [active, setActive] = useState(0);
  const [wished, setWished] = useState(false);
  const safeImages = images.length > 0 ? images : ["/placeholder.svg"];
  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:gap-4">
      {safeImages.length > 1 && (
        <div className="flex shrink-0 gap-2 overflow-x-auto sm:flex-col sm:overflow-visible">
          {safeImages.map((src, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActive(i)}
              className={`h-[68px] w-[68px] shrink-0 overflow-hidden rounded-[8px] border bg-white p-1.5 transition-all ${
                i === active
                  ? "border-sage ring-1 ring-sage/40"
                  : "border-header-border hover:border-foreground/30"
              }`}
              aria-label={`View image ${i + 1}`}
            >
              <img src={src} alt="" className="h-full w-full object-contain" />
            </button>
          ))}
        </div>
      )}
      <div className="relative flex-1 overflow-hidden rounded-[10px] border border-header-border bg-white">
        {showWishlist && (
          <button
            type="button"
            onClick={() => setWished((w) => !w)}
            aria-label="Add to wishlist"
            aria-pressed={wished}
            className={`absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white text-foreground/65 ring-1 ring-header-border transition-colors hover:text-sage ${
              wished ? "text-sage" : ""
            }`}
          >
            <Heart
              className="h-[15px] w-[15px]"
              strokeWidth={1.8}
              fill={wished ? "currentColor" : "none"}
            />
          </button>
        )}
        <div className="aspect-square w-full">
          <img
            src={safeImages[active]}
            alt={alt}
            className="h-full w-full object-contain p-8 transition-opacity duration-300 sm:p-12"
          />
        </div>
      </div>
    </div>
  );
};

export default Gallery;