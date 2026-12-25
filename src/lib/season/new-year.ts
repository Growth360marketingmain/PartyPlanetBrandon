import { useEffect, useState } from "react";

export const NEW_YEAR_MIDNIGHT = Date.parse("2027-01-01T00:00:00-05:00");
export const NEW_YEAR_END = Date.parse("2027-01-03T00:00:00-05:00");
const START = Date.parse("2026-12-24T00:00:00-05:00");

export function getNewYearState(now = Date.now()) {
  if (now < START || now >= NEW_YEAR_END) return null;
  const remaining = Math.max(0, Math.ceil((NEW_YEAR_MIDNIGHT - now) / 1000));
  return {
    celebrating: now >= NEW_YEAR_MIDNIGHT,
    fading: now >= NEW_YEAR_END - 2000,
    days: Math.floor(remaining / 86400),
    hours: Math.floor((remaining % 86400) / 3600),
    minutes: Math.floor((remaining % 3600) / 60),
    seconds: remaining % 60,
  };
}

export function useNewYearState() {
  const [state, setState] = useState(() => getNewYearState());
  useEffect(() => {
    const update = () => setState(getNewYearState());
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") update();
    }, 1000);
    document.addEventListener("visibilitychange", update);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  return state;
}