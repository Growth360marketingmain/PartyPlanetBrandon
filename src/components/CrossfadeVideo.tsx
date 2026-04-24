import { useEffect, useRef, useState } from "react";

interface Props {
  src: string;
  poster?: string;
  ariaLabel?: string;
  className?: string;
  /** Crossfade duration in seconds */
  fade?: number;
}

/**
 * Plays a video in a seamless forward-only loop by crossfading between
 * two staggered <video> elements. Avoids the visible jump of native `loop`
 * when start/end frames don't match.
 */
const CrossfadeVideo = ({ src, poster, ariaLabel, className, fade = 0.8 }: Props) => {
  const aRef = useRef<HTMLVideoElement>(null);
  const bRef = useRef<HTMLVideoElement>(null);
  const [activeA, setActiveA] = useState(true);
  const duration = useRef(0);

  useEffect(() => {
    const a = aRef.current;
    const b = bRef.current;
    if (!a || !b) return;

    const onMeta = () => {
      duration.current = a.duration || 0;
    };
    a.addEventListener("loadedmetadata", onMeta);

    let raf = 0;
    const tick = () => {
      const active = activeARef.current ? a : b;
      const inactive = activeARef.current ? b : a;
      const d = duration.current;
      if (d > 0 && active.currentTime >= d - fade && inactive.paused) {
        inactive.currentTime = 0;
        inactive.play().catch(() => {});
        setActiveA((prev) => {
          activeARef.current = !prev;
          return !prev;
        });
      }
      raf = requestAnimationFrame(tick);
    };

    a.play().catch(() => {});
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      a.removeEventListener("loadedmetadata", onMeta);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, fade]);

  // Mirror state in a ref for the rAF loop
  const activeARef = useRef(activeA);
  useEffect(() => {
    activeARef.current = activeA;
  }, [activeA]);

  // When a video ends, pause it so it can be reset for the next cycle
  const handleEnded = (which: "a" | "b") => () => {
    const el = which === "a" ? aRef.current : bRef.current;
    if (el) el.pause();
  };

  const baseStyle = "transition-opacity duration-700 ease-linear";

  return (
    <>
      <video
        ref={aRef}
        src={src}
        poster={poster}
        muted
        playsInline
        preload="auto"
        aria-label={ariaLabel}
        onEnded={handleEnded("a")}
        className={`${className ?? ""} ${baseStyle}`}
        style={{ opacity: activeA ? 1 : 0 }}
      />
      <video
        ref={bRef}
        src={src}
        poster={poster}
        muted
        playsInline
        preload="auto"
        aria-hidden
        onEnded={handleEnded("b")}
        className={`${className ?? ""} ${baseStyle}`}
        style={{ opacity: activeA ? 0 : 1 }}
      />
    </>
  );
};

export default CrossfadeVideo;