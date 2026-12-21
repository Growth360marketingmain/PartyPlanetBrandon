// Explicit store-local closure dates for the 2026–2027 holiday season.
export const STORE_CLOSED_DATES = ["2026-12-24", "2026-12-25", "2027-01-01", "2027-01-02"] as const;
export const HOLIDAY_CLOSURE_NOTICE = "Closed December 24–25 and January 1–2. You can still order online; orders will be processed on our next open day. No pickup, delivery or shipping dispatch on closed days.";

export function isStoreClosed(date: string): boolean {
  return (STORE_CLOSED_DATES as readonly string[]).includes(date);
}

export function nextOpenDate(date: string): string {
  let next = date;
  while (isStoreClosed(next)) {
    const day = new Date(`${next}T12:00:00Z`);
    day.setUTCDate(day.getUTCDate() + 1);
    next = day.toISOString().slice(0, 10);
  }
  return next;
}