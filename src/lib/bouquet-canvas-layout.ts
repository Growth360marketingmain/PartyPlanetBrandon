/**
 * Pure layout math for the live bouquet canvas. Positions are derived from a
 * bouquet rule's counts so every rule-based bouquet gets a matching wireframe.
 */
export type CanvasSlotKind = "topper" | "star" | "latex" | "weight";
export type CanvasSlot = { kind: CanvasSlotKind; index: number; cx: number; cy: number; r: number };

export const CANVAS_W = 400;
export const CANVAS_H = 520;
export const KNOT = { x: 200, y: 470 };

function row(count: number, cy: number, r: number, spread: number, kind: CanvasSlotKind, start: number): CanvasSlot[] {
  const out: CanvasSlot[] = [];
  const gap = count > 1 ? Math.min(spread / (count - 1), r * (kind === "latex" ? 1.9 : 2.1)) : 0;
  const width = gap * (count - 1);
  for (let i = 0; i < count; i++) {
    // Small deterministic offsets so the cluster reads hand-tied, not gridded.
    const jitter = kind === "latex" ? ((((start + i) * 37) % 7) - 3) * (r / 24) : 0;
    out.push({ kind, index: start + i, cx: 200 - width / 2 + i * gap, cy: cy + jitter, r });
  }
  return out;
}

/** Split n into rows of at most perRow, widest row in the middle-ish. */
function rowsOf(n: number, perRow: number): number[] {
  const rows: number[] = [];
  let left = n;
  while (left > 0) {
    const take = Math.min(perRow, left);
    rows.push(take);
    left -= take;
  }
  return rows;
}

export type CanvasVariant = "cluster" | "floor";

/**
 * Floor bouquets stand as one tall zig-zag column (balloons tied at staggered
 * heights on one weight), matching the store's product photos.
 */
function floorColumn(latex: number, startY: number): CanvasSlot[] {
  const r = latex <= 4 ? 46 : latex <= 6 ? 40 : 34;
  const endY = Math.max(startY, 330);
  const step = latex > 1 ? Math.min(r * 1.75, (endY - startY) / (latex - 1)) : 0;
  const out: CanvasSlot[] = [];
  for (let i = 0; i < latex; i++) {
    const side = i === 0 ? 0 : i % 2 === 1 ? -1 : 1;
    out.push({ kind: "latex", index: i, cx: 200 + side * r * 0.62, cy: startY + i * step, r });
  }
  return out;
}

export function computeCanvasLayout(
  counts: { topper: number; star: number; latex: number; weight: number },
  variant: CanvasVariant = "cluster",
): CanvasSlot[] {
  const slots: CanvasSlot[] = [];
  const topper = Math.max(0, counts.topper);
  const star = Math.max(0, counts.star);
  const latex = Math.max(0, counts.latex);
  const weight = Math.max(0, Math.min(counts.weight, 3));

  // Toppers: big foils at the crown. Many toppers (e.g. 25 mylar) become a dense cluster.
  let y = 90;
  if (topper > 0) {
    const perRow = topper <= 2 ? topper : 5;
    const r = topper === 1 ? 78 : topper === 2 ? 66 : Math.max(26, 150 / perRow);
    let idx = 0;
    const rows = rowsOf(topper, perRow);
    rows.forEach((n, ri) => {
      slots.push(...row(n, y + ri * r * 1.55, r, 260, "topper", idx));
      idx += n;
    });
    y += (rows.length - 1) * r * 1.55 + r + 20;
  }

  // Stars flank the toppers or sit in their own row.
  if (star > 0) {
    const r = star <= 2 ? 36 : 30;
    if (topper > 0 && star <= 2) {
      const top = slots.find((s) => s.kind === "topper")!;
      slots.push({ kind: "star", index: 0, cx: 52, cy: top.cy + 40, r });
      if (star === 2) slots.push({ kind: "star", index: 1, cx: 348, cy: top.cy + 40, r });
    } else {
      let idx = 0;
      rowsOf(star, 5).forEach((n, ri) => {
        slots.push(...row(n, y + 10 + ri * r * 1.7, r, 280, "star", idx));
        idx += n;
      });
      y += rowsOf(star, 5).length * r * 1.7 + 10;
    }
  }

  // Latex: staggered cluster under the crown.
  if (latex > 0 && variant === "floor") {
    slots.push(...floorColumn(latex, topper || star ? Math.max(y + 30, 150) : 70));
  } else if (latex > 0) {
    const perRow = latex <= 6 ? 3 : latex <= 10 ? 4 : 6;
    const rows = rowsOf(latex, perRow);
    const r = latex <= 6 ? 46 : latex <= 10 ? 40 : 28;
    const startY = topper || star ? Math.max(y + r * 0.2, 200) : 110;
    let idx = 0;
    rows.forEach((n, ri) => {
      slots.push(...row(n, startY + ri * r * 1.5, r, 300, "latex", idx));
      idx += n;
    });
  }

  for (let i = 0; i < weight; i++) {
    slots.push({ kind: "weight", index: i, cx: KNOT.x + (i - (weight - 1) / 2) * 44, cy: 490, r: 20 });
  }
  return slots;
}
