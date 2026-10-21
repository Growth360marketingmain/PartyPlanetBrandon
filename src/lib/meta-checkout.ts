export interface MetaCheckoutLine { wooId: number; quantity: number }

/** Parse Meta's `products` param: "woo-123:2,woo-456:1" (ids may also be bare numbers). */
export function parseMetaProducts(raw: string | null | undefined): MetaCheckoutLine[] {
  if (!raw) return [];
  const merged = new Map<number, number>();
  for (const part of raw.split(",")) {
    const [idRaw, qtyRaw] = part.split(":");
    const m = /^(?:woo-)?(\d+)$/i.exec((idRaw ?? "").trim());
    if (!m) continue;
    const id = Number(m[1]);
    const qty = Math.min(99, Math.max(1, Math.floor(Number(qtyRaw ?? 1)) || 1));
    merged.set(id, (merged.get(id) ?? 0) + qty);
  }
  return [...merged].slice(0, 50).map(([wooId, quantity]) => ({ wooId, quantity }));
}
