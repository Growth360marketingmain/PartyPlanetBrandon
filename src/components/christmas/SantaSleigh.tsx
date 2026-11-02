import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useChristmasSeason } from "@/lib/season/christmas";
import "./SantaSleigh.css";
import sleighImg from "@/assets/santa-sleigh.png";

const HIDDEN_PATHS = ["/checkout", "/cart", "/admin", "/order", "/meta-checkout"];

/** Tiny sleigh silhouette that glides across the top of the page every few minutes. */
export default function SantaSleigh() {
  const { active } = useChristmasSeason();
  const { pathname } = useLocation();
  const [flight, setFlight] = useState(0);
  const blocked = HIDDEN_PATHS.some((p) => pathname.startsWith(p));

  useEffect(() => {
    if (!active || blocked) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let t: number;
    const schedule = (first: boolean) => {
      const delay = first ? 12000 : 150000 + Math.random() * 90000; // first pass ~12s, then every 2.5–4 min
      t = window.setTimeout(() => {
        if (!document.hidden) setFlight((f) => f + 1);
        schedule(false);
      }, delay);
    };
    schedule(true);
    return () => window.clearTimeout(t);
  }, [active, blocked]);

  if (!active || blocked || flight === 0) return null;

  return (
    <div key={flight} className="pp-sleigh" aria-hidden="true" onAnimationEnd={() => setFlight(0)}>
      <span className="pp-sleigh__trail" />
      <img src={sleighImg} alt="" width={1536} height={512} className="pp-sleigh__svg" />
    </div>
  );
}
