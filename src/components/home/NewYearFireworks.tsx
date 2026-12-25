import type { CSSProperties } from "react";

/** Small, silent CSS sparks; confined behind the banner copy, never a page overlay. */
export default function NewYearFireworks({ paused, celebrating }: { paused: boolean; celebrating: boolean }) {
  return (
    <div aria-hidden="true" data-testid="new-year-fireworks" className={`pp-ny-fireworks ${paused ? "is-paused" : ""} ${celebrating ? "is-celebrating" : ""}`}>
      {[0, 1, 2].map((burst) => (
        <span key={burst} className={`pp-ny-burst pp-ny-burst--${burst}`}>
          {Array.from({ length: 12 }, (_, ray) => (
            <i key={ray} style={{ "--ray-angle": `${ray * 30}deg`, "--burst-delay": `${burst * 2.6}s` } as CSSProperties} />
          ))}
        </span>
      ))}
    </div>
  );
}