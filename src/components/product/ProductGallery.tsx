import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X, ZoomIn } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";

type Image = { src: string; alt: string };

type Props = {
  images: Image[];
  /** Optional flag pills overlaid top-left of the main image. */
  badges?: Array<{ label: string; tone?: "sale" | "best" | "new" | "neutral" }>;
};

const toneClasses: Record<string, string> = {
  sale: "bg-badge-red text-white",
  best: "bg-foreground text-background",
  new: "bg-sage text-sage-foreground",
  neutral: "bg-background/95 text-foreground border border-header-border",
};

const ProductGallery = ({ images, badges }: Props) => {
  const [active, setActive] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const mainRef = useRef<HTMLDivElement>(null);

  if (images.length === 0) return null;
  const safe = (i: number) => (i + images.length) % images.length;

  // Keyboard arrows when lightbox is open.
  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") setActive((i) => safe(i - 1));
      if (e.key === "ArrowRight") setActive((i) => safe(i + 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen, images.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!mainRef.current) return;
    const rect = mainRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoom({ x, y });
  };

  return (
    <div className="flex flex-col-reverse gap-3 md:flex-row">
      {/* Thumbnails */}
      <div className="rail-scroll flex md:flex-col gap-2 md:max-h-[600px] md:overflow-y-auto md:pr-1 md:w-[78px] overflow-x-auto">
        {images.map((img, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setActive(i)}
            aria-label={`Show image ${i + 1}`}
            aria-current={i === active}
            className={`relative shrink-0 w-[68px] h-[68px] md:w-full md:h-[72px] rounded-xl overflow-hidden border-2 transition-all ${
              i === active
                ? "border-foreground"
                : "border-transparent hover:border-foreground/30 ring-1 ring-header-border"
            }`}
          >
            <img src={img.src} alt={img.alt} className="w-full h-full object-cover" loading="lazy" />
          </button>
        ))}
      </div>

      {/* Main image */}
      <div className="relative flex-1">
        <div
          ref={mainRef}
          className="group relative aspect-square w-full overflow-hidden rounded-2xl bg-gradient-to-br from-sage-soft/40 via-background to-background border border-header-border/60 cursor-zoom-in editorial-shadow"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setZoom(null)}
          onClick={() => setLightboxOpen(true)}
          role="button"
          aria-label="Open image in lightbox"
        >
          <img
            src={images[active].src}
            alt={images[active].alt}
            className="absolute inset-0 m-auto h-full w-full object-contain transition-transform duration-200 ease-out"
            style={
              zoom
                ? {
                    transform: `scale(2)`,
                    transformOrigin: `${zoom.x}% ${zoom.y}%`,
                  }
                : undefined
            }
          />

          {/* Badge overlays */}
          {badges && badges.length > 0 && (
            <div className="absolute left-4 top-4 flex flex-col gap-1.5">
              {badges.map((b) => (
                <span
                  key={b.label}
                  className={`rounded-full px-2.5 py-1 text-[10px] font-bold tracking-wide ${toneClasses[b.tone ?? "neutral"]}`}
                >
                  {b.label}
                </span>
              ))}
            </div>
          )}

          {/* Hover zoom indicator */}
          <div className="absolute right-4 top-4 hidden sm:flex h-9 items-center gap-1.5 rounded-full bg-background/90 backdrop-blur-sm border border-header-border px-3 text-[11px] font-medium text-foreground/70 opacity-0 group-hover:opacity-100 transition-opacity">
            <ZoomIn className="h-3.5 w-3.5" />
            Hover to zoom
          </div>

          {/* Expand */}
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setLightboxOpen(true); }}
            aria-label="Open lightbox"
            className="absolute right-4 bottom-4 h-9 w-9 rounded-full bg-background/95 border border-header-border flex items-center justify-center text-foreground hover:bg-background transition-all hover:scale-105"
          >
            <Expand className="h-4 w-4" />
          </button>

          {/* Prev / next */}
          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setActive(safe(active - 1)); }}
                aria-label="Previous image"
                className="absolute left-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-background/95 border border-header-border flex items-center justify-center hover:bg-background hover:scale-105 transition-all opacity-0 group-hover:opacity-100"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setActive(safe(active + 1)); }}
                aria-label="Next image"
                className="absolute right-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-background/95 border border-header-border flex items-center justify-center hover:bg-background hover:scale-105 transition-all opacity-0 group-hover:opacity-100"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          )}

          {/* Counter */}
          <div className="absolute bottom-4 left-4 text-[11px] bg-background/95 border border-header-border rounded-full px-3 py-1 font-medium text-foreground/70 tabular-nums">
            {active + 1} / {images.length}
          </div>
        </div>
      </div>

      {/* Lightbox */}
      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent className="max-w-5xl w-[95vw] p-0 bg-background border-header-border overflow-hidden">
          <div className="relative aspect-[4/3] w-full bg-gradient-to-br from-sage-soft/30 via-background to-background">
            <img
              src={images[active].src}
              alt={images[active].alt}
              className="absolute inset-0 m-auto h-full w-full object-contain p-6"
            />
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close"
              className="absolute right-4 top-4 h-9 w-9 rounded-full bg-background/95 border border-header-border flex items-center justify-center hover:scale-105 transition-transform"
            >
              <X className="h-4 w-4" />
            </button>
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setActive(safe(active - 1))}
                  aria-label="Previous image"
                  className="absolute left-4 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-background/95 border border-header-border flex items-center justify-center hover:scale-105 transition-transform"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setActive(safe(active + 1))}
                  aria-label="Next image"
                  className="absolute right-4 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-background/95 border border-header-border flex items-center justify-center hover:scale-105 transition-transform"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>
          {/* Lightbox thumbs */}
          {images.length > 1 && (
            <div className="rail-scroll flex gap-2 overflow-x-auto p-4 border-t border-header-border bg-card">
              {images.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActive(i)}
                  className={`shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                    i === active ? "border-foreground" : "border-transparent hover:border-foreground/40 ring-1 ring-header-border"
                  }`}
                >
                  <img src={img.src} alt={img.alt} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProductGallery;
