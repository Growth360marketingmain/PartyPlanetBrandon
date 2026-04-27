import { useState } from "react";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";

type Image = { src: string; alt: string };

const ProductGallery = ({ images }: { images: Image[] }) => {
  const [active, setActive] = useState(0);
  if (images.length === 0) return null;
  const safe = (i: number) => (i + images.length) % images.length;

  return (
    <div className="flex flex-col-reverse gap-3 md:flex-row">
      {/* Thumbnails */}
      <div className="flex md:flex-col gap-2 md:max-h-[560px] md:overflow-y-auto md:pr-1 md:w-[68px]">
        {images.map((img, i) => (
          <button
            key={i}
            onClick={() => setActive(i)}
            aria-label={`Show image ${i + 1}`}
            aria-current={i === active}
            className={`relative shrink-0 w-16 h-16 md:w-full md:h-16 rounded-md overflow-hidden border transition-all ${
              i === active ? "border-foreground ring-1 ring-foreground/30" : "border-border hover:border-foreground/50"
            }`}
          >
            <img src={img.src} alt={img.alt} className="w-full h-full object-cover" loading="lazy" />
          </button>
        ))}
      </div>

      {/* Main image */}
      <div className="relative flex-1">
        <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-muted/30 border border-border">
          <img
            src={images[active].src}
            alt={images[active].alt}
            className="w-full h-full object-contain"
          />
          <button
            onClick={() => setActive(safe(active - 1))}
            aria-label="Previous image"
            className="absolute left-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-background/90 border border-border flex items-center justify-center hover:bg-background"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={() => setActive(safe(active + 1))}
            aria-label="Next image"
            className="absolute right-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-background/90 border border-border flex items-center justify-center hover:bg-background"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <div className="absolute right-3 top-3 h-8 w-8 rounded-full bg-background/90 border border-border flex items-center justify-center text-muted-foreground">
            <Expand className="h-3.5 w-3.5" />
          </div>
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 text-[11px] bg-background/90 border border-border rounded-full px-2.5 py-0.5 text-muted-foreground">
            {active + 1} / {images.length}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductGallery;
