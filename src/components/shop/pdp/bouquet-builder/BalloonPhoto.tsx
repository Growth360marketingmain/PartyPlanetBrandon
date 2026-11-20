import { useEffect, useState } from "react";
import { ImageOff } from "lucide-react";
import { photonUrl, proxifyImageUrl } from "@/lib/image-proxy";

/**
 * Real catalog photo, fitted whole inside its frame. Tries the store's media
 * host first, then the CDN copy, then a clean placeholder.
 */
export default function BalloonPhoto({
  src,
  alt,
  className = "",
  width = 480,
}: {
  src: string | null | undefined;
  alt: string;
  className?: string;
  width?: number;
}) {
  const [stage, setStage] = useState(0);
  useEffect(() => setStage(0), [src]);
  const primary = proxifyImageUrl(src);
  const backup = photonUrl(src, width);

  if (!src || stage === 2 || (!primary && !backup)) {
    return (
      <span className={"flex h-full w-full flex-col items-center justify-center gap-1.5 text-muted-foreground " + className}>
        <ImageOff className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
        <span className="text-[12px] font-medium">Photo coming soon</span>
        <span className="sr-only">{alt}</span>
      </span>
    );
  }
  return (
    <img
      src={stage === 0 ? primary ?? backup : backup}
      alt={alt}
      loading="lazy"
      decoding="async"
      draggable={false}
      onError={() => setStage((s) => (s === 0 && backup && backup !== primary ? 1 : 2))}
      className={"h-full w-full object-contain mix-blend-multiply " + className}
    />
  );
}
