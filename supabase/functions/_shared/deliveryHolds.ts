// Delivery slot holds: a reservation blocks its window only for a short time
// unless it is linked to an order (extended while paying) and then confirmed
// once payment succeeds. Expired holds are released so abandoned checkouts
// never keep a delivery window taken.

export const HOLD_MINUTES = 30;
export const PAYMENT_HOLD_MINUTES = 60;

export const holdExpiry = (minutes: number, from = Date.now()) =>
  new Date(from + minutes * 60_000).toISOString();

// deno-lint-ignore no-explicit-any
type Supa = any;

/** Mark every reserved hold whose time ran out as expired (frees the slot). */
export async function releaseExpiredHolds(supa: Supa) {
  await supa
    .from("delivery_bookings")
    .update({ status: "expired" })
    .eq("status", "reserved")
    .lt("expires_at", new Date().toISOString());
}

/** Link a hold to the Woo order being paid for and keep it during payment. */
export async function attachHoldToOrder(supa: Supa, reservationId: string, wooOrderId: number | string) {
  if (!/^[0-9a-f-]{36}$/i.test(reservationId)) return;
  await supa
    .from("delivery_bookings")
    .update({ woo_order_id: String(wooOrderId), expires_at: holdExpiry(PAYMENT_HOLD_MINUTES) })
    .eq("id", reservationId)
    .eq("status", "reserved");
}

/** Payment succeeded — the hold becomes a permanent booking. */
export async function confirmHoldForOrder(supa: Supa, wooOrderId: number | string) {
  try {
    await supa
      .from("delivery_bookings")
      .update({ status: "confirmed", expires_at: null })
      .eq("woo_order_id", String(wooOrderId))
      .in("status", ["reserved", "expired"]);
  } catch (e) {
    console.error("[deliveryHolds] confirm failed", e);
  }
}

/** Payment failed/cancelled — free the window right away. */
export async function releaseHoldForOrder(supa: Supa, wooOrderId: number | string) {
  try {
    await supa
      .from("delivery_bookings")
      .update({ status: "released" })
      .eq("woo_order_id", String(wooOrderId))
      .eq("status", "reserved");
  } catch (e) {
    console.error("[deliveryHolds] release failed", e);
  }
}
