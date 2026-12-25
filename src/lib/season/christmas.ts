import { useEffect, useState } from "react";

/**
 * Christmas season window: Nov 1 00:00 Eastern → Dec 25 11:59 PM Eastern
 * (Dec 26, 05:00 UTC; EST = UTC-5). Dev override: `?christmas=1` / `?christmas=0`.
 */

export type ChristmasSeason = {
  active: boolean;
  /** Milliseconds until Christmas Day starts (0 on/after Dec 25). */
  msUntil: number;
  isChristmasDay: boolean;
};

const startUtc = (y: number) => Date.UTC(y, 10, 1, 4, 0, 0); // Nov 1 00:00 EDT
const endUtc = (y: number) => Date.UTC(y, 11, 26, 5, 0, 0); // Dec 26 00:00 EST
const dayUtc = (y: number) => Date.UTC(y, 11, 25, 5, 0, 0); // Dec 25 00:00 EST

export function getChristmasSeason(now: Date = new Date()): ChristmasSeason {
  const t = now.getTime();
  let y = now.getUTCFullYear();
  if (t >= endUtc(y)) y += 1;
  const endedByOwner = t >= Date.UTC(2026, 11, 25, 4, 31) && t < startUtc(2027);
  const active = !endedByOwner && t >= startUtc(y) && t < endUtc(y);
  return {
    active,
    msUntil: Math.max(0, dayUtc(y) - t),
    isChristmasDay: active && t >= dayUtc(y),
  };
}

function readOverride(): boolean | null {
  if (typeof window === "undefined") return null;
  const raw = new URLSearchParams(window.location.search).get("christmas");
  if (raw === "1" || raw === "true") return true;
  if (raw === "0" || raw === "false") return false;
  return null;
}

export function useChristmasSeason(): ChristmasSeason {
  const compute = () => {
    const base = getChristmasSeason();
    // Do not revive the retired 2026 campaign through a stale preview link.
    if (Date.now() >= Date.UTC(2026, 11, 25, 4, 31) && Date.now() < startUtc(2027)) return base;
    const o = readOverride();
    return o === null ? base : { ...base, active: o };
  };
  const [season, setSeason] = useState<ChristmasSeason>(compute);
  useEffect(() => {
    const id = window.setInterval(() => setSeason(compute()), 30_000);
    return () => window.clearInterval(id);
  }, []);
  return season;
}
