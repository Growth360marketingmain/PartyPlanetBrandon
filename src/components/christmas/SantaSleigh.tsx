import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useChristmasSeason } from "@/lib/season/christmas";
import "./SantaSleigh.css";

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
      <svg viewBox="0 0 220 60" className="pp-sleigh__svg">
        <g fill="currentColor">
          {[0, 38, 76].map((x) => (
            <g key={x} transform={`translate(${x} 8)`}>
              <ellipse cx="16" cy="20" rx="12" ry="5" />
              <path d="M26 17 l6 -6 l2 2 l-4 6z" />
              <path d="M31 11 l-3 -7 M31 11 l4 -6 M33 9 l3 -5" stroke="currentColor" strokeWidth="1.4" fill="none" />
              <path d="M6 23 l-5 9 M10 24 l-2 10 M22 24 l4 9 M25 23 l7 7" stroke="currentColor" strokeWidth="1.8" fill="none" />
            </g>
          ))}
          <path d="M112 30 L150 26" stroke="currentColor" strokeWidth="1" fill="none" />
          <path d="M150 18 h34 q10 0 14 -10 l4 2 q-4 18 -18 22 h-34z" />
          <circle cx="165" cy="12" r="6" />
          <path d="M160 8 l6 -8 l5 7z" />
          <path d="M146 40 h52 q8 0 10 -6" stroke="currentColor" strokeWidth="2" fill="none" />
          <path d="M154 32 v8 M188 32 v8" stroke="currentColor" strokeWidth="2" />
        </g>
      </svg>
    </div>
  );
}
