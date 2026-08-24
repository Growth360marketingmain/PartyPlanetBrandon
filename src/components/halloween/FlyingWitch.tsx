import { useHalloweenSeason } from "@/lib/season/halloween";
import witchAsset from "@/assets/flying-witch.png.asset.json";

/**
 * FlyingWitch — a small witch that periodically flies across the top of the page.
 *
 * Layered motion: a flight path across the viewport plus an independent
 * bob/tilt so she rides the air rather than sliding flatly.
 * Purely decorative: pointer-events disabled, respects reduced-motion,
 * and only active during the Halloween season window.
 */

export default function FlyingWitch() {
  const { active } = useHalloweenSeason();
  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] hidden h-32 overflow-visible md:block"
      style={{ contain: "layout style" }}
    >
      <div className="hw-witch-flight">
        <div className="hw-witch-bob">
          <img
            src={witchAsset.url}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            className="h-14 w-auto select-none drop-shadow-[0_6px_14px_rgba(0,0,0,0.45)]"
          />
        </div>
      </div>
    </div>
  );
}
