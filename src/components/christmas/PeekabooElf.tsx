import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { X } from "lucide-react";
import elfImg from "@/assets/christmas-elf.png";
import { useChristmasSeason } from "@/lib/season/christmas";
import "./PeekabooElf.css";

const TIPS = [
  "Psst! Santa suits sell fast in December — grab yours early.",
  "Elf tip: bouquets can be delivered on a scheduled day for holiday parties.",
  "Stocking stuffer idea: party favors and mini balloons fit perfectly!",
  "Pickup is usually ready in 24 hours at 939 Oakfield Dr, Brandon.",
  "Planning a holiday party? Try our Plan My Party tool!",
];

const HIDDEN_PATHS = ["/checkout", "/cart", "/admin", "/order", "/meta-checkout"];
const SIDES = ["left", "right", "bottom-left", "bottom-right"] as const;
type Side = (typeof SIDES)[number];

function jingle() {
  try {
    const Ctx = window.AudioContext || (window as any).webkitAudioContext;
    const ctx = new Ctx();
    [1568, 2093, 1760, 2349, 1976].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "triangle";
      o.frequency.value = f;
      const t = ctx.currentTime + i * 0.09;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.08, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.55);
    });
    setTimeout(() => ctx.close(), 1200);
  } catch {
    /* audio optional */
  }
}

export default function PeekabooElf() {
  const { active } = useChristmasSeason();
  const { pathname } = useLocation();
  const [phase, setPhase] = useState<"hidden" | "peek" | "tip">("hidden");
  const [side, setSide] = useState<Side>("right");
  const [tip, setTip] = useState(TIPS[0]);
  const [confetti, setConfetti] = useState(0);
  const hideTimer = useRef<number>();

  const blocked = HIDDEN_PATHS.some((p) => pathname.startsWith(p));

  useEffect(() => {
    setPhase("hidden");
    if (!active || blocked) return;
    if (sessionStorage.getItem("pp-elf-off") === "1") return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const delay = 45000 + Math.random() * 15000;
    const t = window.setTimeout(() => {
      // Skip if a drawer/dialog is open so the elf never covers it.
      if (document.querySelector('[role="dialog"][data-state="open"]')) return;
      setSide(SIDES[Math.floor(Math.random() * SIDES.length)]);
      setTip(TIPS[Math.floor(Math.random() * TIPS.length)]);
      setPhase("peek");
      hideTimer.current = window.setTimeout(() => setPhase("hidden"), reduce ? 6000 : 4000);
    }, delay);
    return () => {
      window.clearTimeout(t);
      window.clearTimeout(hideTimer.current);
    };
  }, [active, blocked, pathname]);

  if (!active || blocked || phase === "hidden") return null;

  const onTap = () => {
    window.clearTimeout(hideTimer.current);
    jingle();
    setConfetti((c) => c + 1);
    setPhase("tip");
    hideTimer.current = window.setTimeout(() => setPhase("hidden"), 7000);
  };

  const dismiss = () => {
    window.clearTimeout(hideTimer.current);
    sessionStorage.setItem("pp-elf-off", "1");
    setPhase("hidden");
  };

  return (
    <div className={`pp-elf pp-elf--${side}`} aria-live="polite">
      {phase === "tip" && (
        <div className="pp-elf__bubble" role="status">
          <span className="pp-elf__bubble-title">A note from the elf</span>
          {tip}
        </div>
      )}
      <button type="button" className="pp-elf__btn" onClick={onTap} aria-label="Tap the holiday elf for a surprise">
        <img src={elfImg} alt="" width={816} height={816} className="pp-elf__img" />
      </button>
      <button type="button" className="pp-elf__close" onClick={dismiss} aria-label="Hide the elf">
        <X className="h-3.5 w-3.5" />
      </button>
      {confetti > 0 && (
        <div key={confetti} className="pp-elf__confetti" aria-hidden="true">
          {Array.from({ length: 22 }).map((_, i) => (
            <i key={i} style={{ "--i": i, "--x": `${Math.random() * 160 - 80}px`, "--r": `${Math.random() * 720}deg` } as React.CSSProperties} />
          ))}
        </div>
      )}
    </div>
  );
}
