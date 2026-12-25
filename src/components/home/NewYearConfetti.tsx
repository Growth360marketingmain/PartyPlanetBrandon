import { useEffect, useRef, useState } from "react";
import { useNewYearState } from "@/lib/season/new-year";
import { confettiColumns, isWhiteSurface } from "@/lib/season/confetti-space";

/** Six small labels, outside all catalog columns. No downloads or interaction layer. */
export default function NewYearConfetti() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const season = useNewYearState();
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const onPause = (event: Event) => setPaused((event as CustomEvent<boolean>).detail);
    window.addEventListener("partyplanet:seasonal-motion", onPause);
    return () => window.removeEventListener("partyplanet:seasonal-motion", onPause);
  }, []);

  const active = !!season;
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !active) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let previous = 0;
    let elapsed = 0;
    let width = 0;
    let height = 0;
    let columns: number[] = [];
    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      columns = confettiColumns(width);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    // Verify all four corners and the center of each label, including after scrolling.
    const emptyWhitePoint = (x: number, y: number) => {
      let node = document.elementFromPoint(x, y);
      if (!node || node.closest("a,button,input,select,textarea,img,picture,video,svg,h1,h2,h3,h4,p,label,[role='dialog']")) return false;
      if (Array.from(node.childNodes).some((child) => child.nodeType === Node.TEXT_NODE && child.textContent?.trim())) return false;
      while (node) {
        const style = getComputedStyle(node);
        if (style.backgroundImage !== "none") return false;
        if (style.backgroundColor !== "rgba(0, 0, 0, 0)" && style.backgroundColor !== "transparent") return isWhiteSurface(style.backgroundColor);
        node = node.parentElement;
      }
      return false;
    };
    const draw = (time: number) => {
      frame = window.requestAnimationFrame(draw);
      if (time - previous < 50) return; // Lightweight 20fps, no layout changes.
      elapsed += Math.min(time - previous, 100);
      previous = time;
      ctx.clearRect(0, 0, width, height);
      ctx.font = "600 15px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      columns.forEach((x, side) => {
        for (let i = 0; i < 3; i++) {
          const y = (elapsed * .025 + (i + side * .5) * (height + 80) / 3) % (height + 80) - 40;
          const safe = [[x - 29, y - 15], [x + 29, y - 15], [x - 29, y + 15], [x + 29, y + 15], [x, y]].every(([px, py]) => emptyWhitePoint(px, py));
          if (!safe) continue;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate((side ? -1 : 1) * .12);
          ctx.globalAlpha = .5;
          ctx.fillStyle = i % 2 ? "#152747" : "#aa8437";
          ctx.fillText("2027", 0, 0);
          ctx.restore();
        }
      });
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      previous = performance.now();
      if (!paused && !reduced.matches && document.visibilityState === "visible" && columns.length) frame = requestAnimationFrame(draw);
      else ctx.clearRect(0, 0, width, height);
    };
    const onResize = () => { resize(); sync(); };
    resize();
    sync();
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(frame);
      ctx.clearRect(0, 0, width, height);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", sync);
    };
  }, [active, paused]);

  if (!active) return null;
  return <canvas ref={canvasRef} aria-hidden="true" data-testid="new-year-confetti" className="pp-ny-confetti" style={{ opacity: season.fading ? 0 : 1 }} />;
}