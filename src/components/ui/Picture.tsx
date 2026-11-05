import type { ImgHTMLAttributes } from "react";

/**
 * Output shape produced by `vite-imagetools` when a source image is
 * imported with `?as=picture` (optionally combined with `w=…&format=…`
 * to generate a multi-format, multi-size srcset).
 *
 * Example:
 *   import hero from "@/assets/hero.jpg?w=480;960;1440&format=avif;webp;jpg&as=picture";
 */
export type PictureSource = {
  sources?: Record<string, string> | null; // e.g. { avif: "x 480w, y 960w", webp: "..." }
  img?: { src: string; w?: number; h?: number } | null;
};

export type PictureInput = PictureSource | string | null | undefined;

/** Some preview import pipelines return the original URL instead of image metadata. */
export function normalizePictureSource(source: PictureInput) {
  if (typeof source === "string") {
    return { sources: {}, img: { src: source } };
  }
  return {
    sources: source?.sources ?? {},
    img: source?.img ?? { src: undefined },
  };
}

type PictureProps = Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "srcSet"> & {
  source: PictureInput;
  /**
   * Responsive `sizes` attribute — critical for the browser to pick the
   * right srcset candidate. Default assumes a full-width image.
   */
  sizes?: string;
  /** Optional className applied to the outer <picture>. */
  pictureClassName?: string;
};

/**
 * Renders a responsive <picture> using the AVIF/WebP/JPEG sources
 * produced by vite-imagetools. Falls back to the plain <img> src for
 * older browsers.
 */
export function Picture({
  source,
  sizes = "100vw",
  pictureClassName,
  alt = "",
  ...imgProps
}: PictureProps) {
  const { sources, img } = normalizePictureSource(source);
  // Prefer modern formats first: AVIF → WebP → everything else.
  const orderedTypes = ["avif", "webp", ...Object.keys(sources).filter((t) => t !== "avif" && t !== "webp")];
  return (
    <picture className={pictureClassName}>
      {orderedTypes.map((type) =>
        sources[type] ? (
          <source key={type} type={`image/${type}`} srcSet={sources[type]} sizes={sizes} />
        ) : null,
      )}
      <img
        src={img.src}
        width={img.w}
        height={img.h}
        alt={alt}
        {...imgProps}
      />
    </picture>
  );
}

export default Picture;