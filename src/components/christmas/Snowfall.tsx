import { useMemo } from "react";

/** Lightweight CSS snowfall overlay; hidden for reduced-motion users. */
const Snowfall = ({ count = 36 }: { count?: number }) => {
  const flakes = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: (i * 37) % 100,
        size: 3 + ((i * 7) % 5),
        duration: 8 + ((i * 13) % 9),
        delay: -((i * 11) % 15),
        drift: ((i % 5) - 2) * 15,
        opacity: 0.5 + ((i * 3) % 5) / 10,
      })),
    [count],
  );
  return (
    <div className="pointer-events-none absolute inset-0 z-[5] overflow-hidden" aria-hidden>
      {flakes.map((f, i) => (
        <span
          key={i}
          className="xm-flake"
          style={{
            left: `${f.left}%`,
            width: f.size,
            height: f.size,
            opacity: f.opacity,
            animationDuration: `${f.duration}s`,
            animationDelay: `${f.delay}s`,
            ["--xm-drift" as string]: `${f.drift}px`,
          }}
        />
      ))}
    </div>
  );
};

export default Snowfall;
