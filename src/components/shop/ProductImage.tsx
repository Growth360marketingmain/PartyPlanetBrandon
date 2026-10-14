import { useEffect, useState } from "react";
import { Camera, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { proxifyImageUrl, imageFallbackUrl } from "@/lib/image-proxy";

type Props = {
  src?: string | null;
  alt: string;
  className?: string;
  imgClassName?: string;
  loading?: "eager" | "lazy";
  fetchPriority?: "high" | "low" | "auto";
  width?: number;
  height?: number;
  /** Responsive sizes hint (e.g. "(min-width: 1024px) 25vw, 50vw"). */
  sizes?: string;
  /** "card" = compact tile; "hero" = full PDP gallery. */
  size?: "card" | "thumb" | "hero";
};

/**
 * Renders a real product image, or a branded "Image coming soon" placeholder
 * when the source is missing/broken. Never references demo/placeholder assets.
 *
 * Images load directly from the store's media host. If the origin refuses the
 * request (hotlink protection), we retry once via the free WordPress.com CDN
 * mirror before showing the placeholder.
 */
export const ProductImage = ({
  src,
  alt,
  className,
  imgClassName,
  loading = "lazy",
  fetchPriority = "auto",
  width,
  height,
  sizes,
  size = "card",
}: Props) => {
  const [failed, setFailed] = useState(false);
  const [useFallback, setUseFallback] = useState(false);
  // Reset retry state when the product (and its image) changes.
  useEffect(() => {
    setFailed(false);
    setUseFallback(false);
  }, [src]);

  const resolvedSrc = proxifyImageUrl(src);
  // Computed unconditionally: handleError needs it on the very first error,
  // before any fallback state exists.
  const fallbackSrc = imageFallbackUrl(src);
  const displaySrc = useFallback && fallbackSrc ? fallbackSrc : resolvedSrc;
  const hasSrc = !!displaySrc && !failed;

  const handleError = () => {
    if (fallbackSrc && !useFallback) {
      setUseFallback(true);
    } else {
      setFailed(true);
    }
  };

  if (!hasSrc) {
    const iconSize =
      size === "hero" ? "h-9 w-9" : size === "thumb" ? "h-4 w-4" : "h-6 w-6";
    const badgePad =
      size === "hero" ? "p-5" : size === "thumb" ? "p-2" : "p-3.5";
    const headlineSize =
      size === "hero" ? "text-base" : "text-[11px]";
    const subSize =
      size === "hero" ? "text-[12px]" : "text-[9px]";
    return (
      <div
        aria-label={`${alt} — image coming soon`}
        className={cn(
          "relative flex h-full w-full flex-col items-center justify-center gap-3 overflow-hidden",
          "bg-[linear-gradient(135deg,hsl(var(--sage-soft)/0.55),hsl(var(--cream)/0.5)_55%,hsl(var(--sage-soft)/0.35))]",
          className,
        )}
      >
        {/* Soft floating orbs for depth */}
        <div aria-hidden className="pointer-events-none absolute -top-8 -right-8 h-24 w-24 rounded-full bg-[radial-gradient(circle,hsl(var(--primary)/0.18),transparent_70%)]" />
        <div aria-hidden className="pointer-events-none absolute -bottom-10 -left-10 h-28 w-28 rounded-full bg-[radial-gradient(circle,hsl(var(--sage)/0.22),transparent_70%)]" />
        {/* Fine dotted grain */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.18]"
          style={{
            backgroundImage:
              "radial-gradient(hsl(var(--foreground)/0.35) 0.6px, transparent 0.6px)",
            backgroundSize: "10px 10px",
          }}
        />

        {/* Icon medallion */}
        <div
          className={cn(
            "relative z-10 rounded-full bg-background/70 backdrop-blur-sm ring-1 ring-foreground/10 shadow-sm",
            badgePad,
          )}
        >
          <Camera
            className={cn(iconSize, "text-foreground/70")}
            strokeWidth={1.5}
          />
          {size !== "thumb" && (
            <Sparkles
              aria-hidden
              className="absolute -top-1 -right-1 h-3.5 w-3.5 text-primary/70"
              strokeWidth={1.8}
            />
          )}
        </div>

        {size !== "thumb" && (
          <div className="relative z-10 flex flex-col items-center gap-0.5 px-3 text-center">
            <span
              className={cn(
                "font-display font-semibold tracking-tight text-foreground/80",
                headlineSize,
              )}
            >
              Image coming soon
            </span>
            <span
              className={cn(
                "uppercase tracking-[0.22em] text-foreground/45",
                subSize,
              )}
            >
              Photo on the way
            </span>
          </div>
        )}
      </div>
    );
  }

  return (
    <img
      src={displaySrc}
      alt={alt}
      loading={loading}
      fetchPriority={fetchPriority}
      decoding="async"
      sizes={sizes}
      width={width}
      height={height}
      onError={handleError}
      className={cn("h-full w-full object-contain", imgClassName)}
    />
  );
};

export default ProductImage;
