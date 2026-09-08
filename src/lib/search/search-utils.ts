/**
 * Search query utilities: normalization, fuzzy matching, typo correction.
 */

export function normalizeQuery(q: string): string {
  return q
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[^a-z0-9\sñáéíóúü]/g, "");
}

/** Simple fuzzy prefix score. Higher = better match. */
export function fuzzyScore(name: string, query: string): number {
  const n = name.toLowerCase();
  const q = query.toLowerCase();

  if (n === q) return 5;
  if (n.startsWith(q)) return 4;
  if (n.includes(q)) return 3;

  // Allow single-char skipped fuzzy match for longer queries
  if (q.length >= 3) {
    let j = 0;
    for (let i = 0; i < n.length && j < q.length; i++) {
      if (n[i] === q[j]) j++;
    }
    if (j === q.length) return 2;
  }

  return 0;
}

/** Lightweight client-side typo map for common party-supply misspellings. */
export const TYPO_MAP: Record<string, string> = {
  baloon: "balloon",
  baloons: "balloons",
  ballon: "balloon",
  ballons: "balloons",
  balon: "balloon",
  ballooon: "balloon",
  pinata: "piñata",
  pinatas: "piñatas",
  piniata: "piñata",
  pinyata: "piñata",
  costum: "costume",
  costums: "costumes",
  constume: "costume",
  constumes: "costumes",
  custome: "costume",
  birthdy: "birthday",
  brithday: "birthday",
  bithday: "birthday",
  bday: "birthday",
  haloween: "halloween",
  hallowen: "halloween",
  halowen: "halloween",
  halloweeen: "halloween",
  christmass: "christmas",
  chritmas: "christmas",
  xmas: "christmas",
  gradutaion: "graduation",
  gradution: "graduation",
  grad: "graduation",
  piñata: "piñata",
  spidermn: "spiderman",
  spidey: "spiderman",
  "spider man": "spiderman",
  unicron: "unicorn",
  dinosuar: "dinosaur",
  dinasaur: "dinosaur",
  mermade: "mermaid",
  princes: "princess",
  confeti: "confetti",
  streemers: "streamers",
  candel: "candle",
  candels: "candles",
  helum: "helium",
  annivesary: "anniversary",
  anniversry: "anniversary",
  "baby shwer": "baby shower",
  "baby showr": "baby shower",
  bachelorete: "bachelorette",
};

export function suggestCorrection(query: string): string | undefined {
  const normalized = normalizeQuery(query);
  const direct = TYPO_MAP[normalized];
  if (direct) return direct;

  // Try normalizing without accents for broader match
  const stripped = normalized
    .replace(/ñ/g, "n")
    .replace(/á/g, "a")
    .replace(/é/g, "e")
    .replace(/í/g, "i")
    .replace(/ó/g, "o")
    .replace(/ú/g, "u")
    .replace(/ü/g, "u");
  return TYPO_MAP[stripped];
}
