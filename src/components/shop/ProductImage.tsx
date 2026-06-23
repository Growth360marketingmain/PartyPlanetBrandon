import { useState } from "react";
import { ImageOff } from "lucide-react";
import { cn } from "@/lib/utils";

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
  const hasSrc = !!src && !failed;

  if (!hasSrc) {
    const iconSize =
      size === "hero" ? "h-14 w-14" : size === "thumb" ? "h-5 w-5" : "h-9 w-9";
    const labelSize =
      size === "hero"
        ? "text-[13px]"
        : size === "thumb"
          ? "text-[9px]"
          : "text-[11px]";
    return (
      <div
        aria-label={`${alt} — image coming soon`}
        className={cn(
          "flex h-full w-full flex-col items-center justify-center gap-2 bg-[linear-gradient(135deg,hsl(var(--sage-soft)/0.4),hsl(var(--sage-soft)/0.15))] text-foreground/55",
          className,
        )}
      >
        <ImageOff className={cn(iconSize, "text-foreground/35")} strokeWidth={1.5} />
        {size !== "thumb" && (
          <span
            className={cn(
              "px-2 text-center font-semibold uppercase tracking-[0.12em] text-foreground/55",
              labelSize,
            )}
          >
            Image coming soon
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src!}
      alt={alt}
      loading={loading}
      fetchPriority={fetchPriority}
      decoding="async"
      sizes={sizes}
      width={width}
      height={height}
      onError={() => setFailed(true)}
      className={cn("h-full w-full object-contain", imgClassName)}
    />
  );
};

export default ProductImage;