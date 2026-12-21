import { useEffect, useState } from "react";
import { isStoreClosed, nextOpenDate } from "../../../supabase/functions/_shared/storeClosures";

export type HolidayClosure = {
  theme: "christmas" | "new-year";
  greeting: string;
  reopening: string;
};

const localDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit",
});
const reopeningDate = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC", month: "long", day: "numeric",
});

export function getHolidayClosure(now = new Date()): HolidayClosure | null {
  const parts = localDate.formatToParts(now);
  const value = (type: string) => parts.find((part) => part.type === type)?.value;
  const date = `${value("year")}-${value("month")}-${value("day")}`;
  if (!isStoreClosed(date)) return null;
  const christmas = date.slice(5, 7) === "12";
  return {
    theme: christmas ? "christmas" : "new-year",
    greeting: christmas ? "Merry Christmas from Party Planet!" : "Happy New Year from Party Planet!",
    reopening: reopeningDate.format(new Date(`${nextOpenDate(date)}T12:00:00Z`)),
  };
}

export function useHolidayClosure() {
  const [closure, setClosure] = useState(() => getHolidayClosure());
  useEffect(() => {
    const update = () => setClosure(getHolidayClosure());
    const id = window.setInterval(update, 30_000);
    document.addEventListener("visibilitychange", update);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  return closure;
}