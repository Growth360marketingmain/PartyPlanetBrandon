import type { SlotItem } from "@/lib/bouquet-slots";

/**
 * Set how many of one balloon are picked while keeping every other colour in
 * the order the shopper chose it. The quantity rows and the live design both
 * follow this order, so a row must never jump when its count changes.
 */
export function setPickQty(list: SlotItem[], item: SlotItem, qty: number, maxTotal: number): SlotItem[] {
  const order: string[] = [];
  const groups = new Map<string, { item: SlotItem; count: number }>();
  for (const it of list) {
    const g = groups.get(it.id);
    if (g) g.count += 1;
    else {
      groups.set(it.id, { item: it, count: 1 });
      order.push(it.id);
    }
  }
  const others = list.filter((it) => it.id !== item.id).length;
  const count = Math.max(0, Math.min(Math.floor(qty), maxTotal - others));
  if (!groups.has(item.id)) order.push(item.id);
  groups.set(item.id, { item: groups.get(item.id)?.item ?? item, count });
  return order.flatMap((id) => {
    const g = groups.get(id)!;
    return Array.from({ length: g.count }, () => g.item);
  });
}
