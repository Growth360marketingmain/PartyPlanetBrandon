import { useEffect, useRef, useState } from "react";
import { useNewYearState } from "@/lib/season/new-year";
import { confettiColumns, isWhiteSurface } from "@/lib/season/confetti-space";

/** Metallic labels and tumbling paper, outside all catalog columns. */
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
    const tokens = getComputedStyle(document.documentElement);
    const color = (name: string) => `hsl(${tokens.getPropertyValue(name).trim()})`;
    const gold = color("--confetti-gold");
    const goldGlint = color("--confetti-gold-glint");
    const silver = color("--confetti-silver");
    const silverGlint = color("--confetti-silver-glint");
    const navy = color("--primary");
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
      if (time - previous < 33) return; // Smooth 30fps, no layout changes.
      elapsed += Math.min(time - previous, 100);
      previous = time;
      ctx.clearRect(0, 0, width, height);
      ctx.font = "800 19px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      columns.forEach((column, side) => {
        for (let i = 0; i < 18; i++) {
          const phase = elapsed / 1000 + i * 1.7;
          const label = i % 6 === 0;
          const x = column + Math.sin(phase * .55) * 12 + (i % 3 - 1) * Math.min(34, (width - 1400) / 8 - 30);
          const y = (elapsed * (.028 + (i % 4) * .004) + (i + side * .5) * (height + 80) / 18) % (height + 80) - 40;
          const safe = [[x - 29, y - 20], [x + 29, y - 20], [x - 29, y + 20], [x + 29, y + 20], [x, y]].every(([px, py]) => emptyWhitePoint(px, py));
          if (!safe) continue;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(label ? Math.sin(phase) * .22 : phase * .8);
          const edgeFade = Math.min(1, Math.max(0, y / 60), Math.max(0, (height - y) / 60));
          ctx.globalAlpha = edgeFade * (.7 + .18 * (Math.sin(phase * .8) + 1) / 2);
          const glint = Math.sin(phase * .6) * 12;
          const metallic = ctx.createLinearGradient(-20 + glint, -8, 20 + glint, 8);
          metallic.addColorStop(0, i % 2 ? silver : gold);
          metallic.addColorStop(.45, i % 2 ? silverGlint : goldGlint);
          metallic.addColorStop(1, i % 2 ? silver : gold);
          ctx.fillStyle = i % 5 === 0 && !label ? navy : metallic;
          ctx.strokeStyle = metallic;
          if (label) {
            ctx.fillText("2027", 0, 0);
          } else if (i % 4 === 1) {
            // Fine curled ribbon, rather than a static text shower.
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-5, -12);
            ctx.bezierCurveTo(12, -8, -12, 1, 4, 4);
            ctx.bezierCurveTo(12, 8, -8, 12, 1, 14);
            ctx.stroke();
          } else if (i % 4 === 2) {
            ctx.beginPath();
            for (let point = 0; point < 8; point++) {
              const angle = point * Math.PI / 4;
              const radius = point % 2 ? 2 : 8;
              const px = Math.cos(angle) * radius;
              const py = Math.sin(angle) * radius;
              if (point === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.fill();
          } else {
            ctx.scale(Math.max(.22, Math.abs(Math.cos(phase))), 1);
            ctx.fillRect(-4, -7, 8, 14);
          }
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