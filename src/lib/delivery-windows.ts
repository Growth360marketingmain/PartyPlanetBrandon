// Delivery windows per date. Sunday the store closes at 4 PM, so no Sunday
// window may end after 16:00. Keep in sync with supabase/functions/_shared/deliveryWindows.ts.
import { isStoreClosed } from "../../supabase/functions/_shared/storeClosures";
export type DeliveryWindow = { start: string; end: string; label: string };

const BASE: DeliveryWindow[] = [
  { start: "09:00", end: "11:00", label: "9:00 AM - 11:00 AM" },
  { start: "11:00", end: "13:00", label: "11:00 AM - 1:00 PM" },
  { start: "13:00", end: "15:00", label: "1:00 PM - 3:00 PM" },
  { start: "15:00", end: "17:00", label: "3:00 PM - 5:00 PM" },
  { start: "17:00", end: "19:00", label: "5:00 PM - 7:00 PM" },
];

/** Weekday (0 = Sunday) of a calendar date "YYYY-MM-DD". */
export function weekdayOf(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function deliveryWindowsFor(date: string): DeliveryWindow[] {
  if (isStoreClosed(date)) return [];
  if (weekdayOf(date) !== 0) return BASE.map((w) => ({ ...w }));
  return BASE.filter((w) => w.start < "16:00").map((w) =>
    w.end > "16:00" ? { ...w, end: "16:00", label: "3:00 PM - 4:00 PM" } : { ...w },
  );
}
