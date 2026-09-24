import { useEffect, useState } from "react";
import { useHalloweenSeason } from "@/lib/season/halloween";

const ICONS = ["🦇", "🎃", "👻", "🦇", "🎃", "🍬"];

/** Tiny celebratory burst of bats/pumpkins after add-to-cart. Non-blocking. */
export default function HalloweenCartBurst() {
  const { active } = useHalloweenSeason();
  const [burst, setBurst] = useState(0);

  useEffect(() => {
    if (!active) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let t: number | undefined;
    const on = () => {
      setBurst((b) => b + 1);
      window.clearTimeout(t);
      t = window.setTimeout(() => setBurst(0), 1400);
    };
    window.addEventListener("pp:added-to-cart", on);
    return () => {
      window.removeEventListener("pp:added-to-cart", on);
      window.clearTimeout(t);
    };
  }, [active]);

  if (!active || !burst) return null;

  return (
    <div key={burst} aria-hidden className="pointer-events-none fixed bottom-24 right-6 z-[70] h-0 w-0">
      {ICONS.map((icon, i) => {
        const angle = (-160 + i * 28) * (Math.PI / 180);
        const dist = 70 + (i % 3) * 25;
        return (
          <span
            key={i}
            className="hw-burst absolute text-[22px]"
            style={{
              ["--dx" as string]: `${Math.cos(angle) * dist}px`,
              ["--dy" as string]: `${Math.sin(angle) * dist}px`,
              animationDelay: `${i * 30}ms`,
            }}
          >
            {icon}
          </span>
        );
      })}
    </div>
  );
}
