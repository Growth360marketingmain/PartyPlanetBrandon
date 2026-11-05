import type { SlotItem } from "@/lib/bouquet-slots";

const isLimeGreen = (item: SlotItem) => /\blime[\s-]+green\b/i.test(item.name);

/** Bouquet-only aliases: keep the original product identity, never mutate retail rows. */
export function bouquetLatexOptions(items: SlotItem[]): SlotItem[] {
  const limeOptions = items.filter(isLimeGreen);
  // Prefer the plain color listing; fall back to the bag listing if it is all we have.
  const preferred = [...limeOptions].sort((a, b) => a.name.length - b.name.length || a.woo_id - b.woo_id)[0];
  return items.flatMap((item) => {
    if (!isLimeGreen(item)) return [item];
    if (item.id !== preferred?.id) return [];
    return [{ ...item, name: "Lime Green Latex Balloons" }];
  });
}