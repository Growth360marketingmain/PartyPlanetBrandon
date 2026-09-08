/**
 * Store-wide approximate costume sizing, derived from the size labels used
 * across the current catalog. Measurements are in inches.
 */

export type SizeGroupId = "infant" | "kids" | "women" | "men";

export interface SizeGroup {
  id: SizeGroupId;
  label: string;
  blurb: string;
  columns: string[];
  rows: string[][];
  measure: string[];
  note?: string;
}

export const COSTUME_SIZE_GROUPS: SizeGroup[] = [
  {
    id: "infant",
    label: "Infant & Toddler",
    blurb: "Approximate fit · measurements in inches",
    columns: ["Store Size", "Approx. Age", "Height", "Chest", "Waist", "Weight"],
    rows: [
      ["1T–2T", "12–24 mo", "30–34", "19–21", "18–20", "22–30"],
      ["2T", "2 yr", "33–35", "20–21", "19–21", "27–30"],
      ["3T–4T", "3–4 yr", "36–41", "21–23", "20–22", "31–38"],
      ["4T", "4 yr", "39–41", "22–23", "21–22", "34–38"],
      ["4–5", "4–5 yr", "40–44", "23–24", "21–23", "36–44"],
      ["4–6X", "4–6 yr", "42–48", "23–26", "21–23", "40–52"],
    ],
    measure: [
      "Height: barefoot, head to floor.",
      "Chest: fullest part of torso.",
      "Weight: use current weight.",
    ],
    note: "The catalog uses overlapping labels including 2T, 3T–4T, 4T, 4–5 and 4–6X.",
  },
  {
    id: "kids",
    label: "Kids",
    blurb: "Approximate child costume fit · measurements in inches",
    columns: ["Store Size", "Approx. Age", "Height", "Chest", "Waist"],
    rows: [
      ["3T–4T", "3–4", "36–41", "21–23", "20–22"],
      ["4–6X", "4–6", "42–48", "23–26", "21–23"],
      ["7–8", "7–8", "49–54", "26–28", "23–24"],
      ["8–10", "8–10", "52–58", "27–30", "23–25"],
      ["10–12", "10–12", "56–61", "29–32", "24–27"],
      ["12–14", "12–14", "59–65", "31–34", "25–28"],
      ["14–16", "14–16", "63–69", "33–37", "27–31"],
    ],
    measure: [
      "Height: barefoot, head to floor.",
      "Chest: fullest part, tape level.",
      "Waist: natural waistline.",
    ],
    note: "Choose by body measurement — not age alone. Children's size labels overlap across manufacturers.",
  },
  {
    id: "women",
    label: "Women",
    blurb: "Approximate adult costume fit · measurements in inches",
    columns: ["Store Size", "US Size", "Bust", "Waist", "Hips"],
    rows: [
      ["XS", "0–2", "31–33", "24–26", "34–36"],
      ["S", "4–6", "33–35", "26–28", "36–38"],
      ["M", "8–10", "35–38", "28–31", "38–41"],
      ["L", "12–14", "38–41", "31–34", "41–44"],
      ["XL", "16–20", "42–47", "35–40", "45–50"],
      ["1X/2X", "16–20", "44–50", "38–44", "46–52"],
      ["3X/4X", "22–26", "50–58", "44–52", "52–60"],
    ],
    measure: [
      "Bust: fullest part, tape level.",
      "Waist: natural waistline.",
      "Hips: fullest part of hips.",
    ],
    note: "Catalog also includes combined labels such as S/M and M/L; use the combined measurement ranges.",
  },
  {
    id: "men",
    label: "Men",
    blurb: "Approximate adult costume fit · measurements in inches",
    columns: ["Store Size", "Suit/Chest", "Chest", "Waist", "Inseam"],
    rows: [
      ["S", "34–36", "34–37", "28–31", "30–31"],
      ["M", "38–40", "38–41", "32–35", "31–32"],
      ["L", "42–44", "42–45", "36–39", "32–33"],
      ["XL", "46–48", "46–49", "40–43", "32–34"],
      ["XXL", "50–52", "50–53", "44–47", "32–34"],
      ["Standard", "40–48", "40–48", "32–42", "31–34"],
      ["Plus", "50–54", "50–54", "44–50", "32–34"],
    ],
    measure: [
      "Chest: fullest part, under arms.",
      "Waist: where pants naturally sit.",
      "Inseam: crotch seam to ankle.",
    ],
    note: "One Size or OS indicates a manufacturer one-size fit and may not match the Standard range.",
  },
];

export const SIZE_GUIDE_FIT_NOTE =
  "These are approximate store-wide ranges based on size labels in the current catalog. Costume sizing varies by brand and style. If between sizes, choose the larger size.";

/** Best-guess default tab for a product (name + categories). */
export function guessSizeGroup(input: {
  name?: string;
  categoryNames?: string[];
  categorySlugs?: string[];
}): SizeGroupId {
  const hay = [input.name, ...(input.categoryNames ?? []), ...(input.categorySlugs ?? [])]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  if (/\b(infant|toddler|baby|newborn|\dt\b)/.test(hay)) return "infant";
  if (/\b(kid|kids|child|children|boy|girl|youth|junior|teen)\b/.test(hay)) return "kids";
  if (/\b(men|mens|man|male|adult men)\b/.test(hay)) return "men";
  if (/\b(women|womens|woman|female|ladies|miss|sexy)\b/.test(hay)) return "women";
  return "women";
}

/** Whether a product should show the costume size guide. */
export function isCostumeSized(input: {
  name?: string;
  categoryNames?: string[];
  categorySlugs?: string[];
}): boolean {
  const hay = [input.name, ...(input.categoryNames ?? []), ...(input.categorySlugs ?? [])]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return /\b(costume|costumes|dress[- ]up|cosplay|jumpsuit|tutu|cape|robe|gown|onesie)\b/.test(hay);
}
