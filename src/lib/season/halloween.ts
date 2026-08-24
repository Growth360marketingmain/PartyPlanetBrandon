import { useEffect, useState } from "react";

/**
 * Halloween season window helper.
 *
 * Active from Sept 1 through Oct 31, 11:59 PM Eastern (EDT = UTC-4),
 * i.e. it switches itself off at Nov 1, 04:00 UTC.
 *
 * Dev override: append `?halloween=1` to force on, `?halloween=0` to force off.
 */

const HALLOWEEN_START_MONTH = 8; // September (0-indexed)
const HALLOWEEN_START_DAY = 1;

export type HalloweenSeason = {
  /** Whether the Halloween theme should render */
  active: boolean;
  /** Milliseconds until Halloween day starts (0 once it's Oct 31 or later) */
  msUntil: number;
  /** True on Oct 31 itself */
  isHalloweenDay: boolean;
};

function seasonEndUtc(year: number) {
  // Nov 1, 04:00 UTC === Oct 31, 11:59:59 PM Eastern (rounded)
  return Date.UTC(year, 10, 1, 4, 0, 0);
}

function seasonStartUtc(year: number) {
  return Date.UTC(year, HALLOWEEN_START_MONTH, HALLOWEEN_START_DAY, 4, 0, 0);
}

/** Oct 31, 00:00 Eastern in UTC ms — the countdown target. */
function halloweenDayStartUtc(year: number) {
  return Date.UTC(year, 9, 31, 4, 0, 0);
}

export function getHalloweenSeason(now: Date = new Date()): HalloweenSeason {
  const t = now.getTime();
  let year = now.getUTCFullYear();
  // After the window closed this year, target next year's window (inactive).
  if (t >= seasonEndUtc(year)) year += 1;

  const active = t >= seasonStartUtc(year) && t < seasonEndUtc(year);
  const dayStart = halloweenDayStartUtc(year);

  return {
    active,
    msUntil: Math.max(0, dayStart - t),
    isHalloweenDay: active && t >= dayStart,
  };
}

function readOverride(): boolean | null {
  if (typeof window === "undefined") return null;
  const raw = new URLSearchParams(window.location.search).get("halloween");
  if (raw === "1" || raw === "true") return true;
  if (raw === "0" || raw === "false") return false;
  return null;
}

export function useHalloweenSeason(): HalloweenSeason {
  const [season, setSeason] = useState<HalloweenSeason>(() => {
    const base = getHalloweenSeason();
    const override = readOverride();
    return override === null ? base : { ...base, active: override };
  });

  useEffect(() => {
    const override = readOverride();
    const tick = () => {
      const base = getHalloweenSeason();
      setSeason(override === null ? base : { ...base, active: override });
    };
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);

  return season;
}

export function splitCountdown(ms: number) {
  const totalSeconds = Math.floor(ms / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}
