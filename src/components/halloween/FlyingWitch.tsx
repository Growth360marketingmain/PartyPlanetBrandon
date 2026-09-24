import { useHalloweenSeason } from "@/lib/season/halloween";
import witchImage from "@/assets/flying-witch.png";
import HalloweenCartBurst from "./HalloweenCartBurst";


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
    <>
    <HalloweenCartBurst />
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] hidden h-32 max-w-full overflow-x-clip md:block"
      style={{ contain: "layout style" }}
    >
      <div className="hw-witch-flight">
        <div className="hw-witch-bob">
          <img
            src={witchImage}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            className="h-20 w-auto select-none drop-shadow-[0_8px_20px_rgba(0,0,0,0.55)]"
          />

        </div>
      </div>
    </div>
    </>
  );
}
