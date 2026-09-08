// Shared search vocabulary: common misspellings and shop-specific synonyms.
// Used to expand a shopper's query before it hits the ranked search index.

export const TYPO_MAP: Record<string, string> = {
  baloon: "balloon",
  baloons: "balloon",
  ballon: "balloon",
  ballons: "balloon",
  balon: "balloon",
  ballooon: "balloon",
  pinata: "pinata",
  piniata: "pinata",
  pinyata: "pinata",
  costum: "costume",
  costums: "costume",
  constume: "costume",
  constumes: "costume",
  custome: "costume",
  birthdy: "birthday",
  brithday: "birthday",
  bday: "birthday",
  bithday: "birthday",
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
  annivesary: "anniversary",
  anniversry: "anniversary",
  bachelorete: "bachelorette",
  spidermn: "spiderman",
  spidey: "spiderman",
  "spider man": "spiderman",
  unicron: "unicorn",
  dinosuar: "dinosaur",
  dinasaur: "dinosaur",
  mermade: "mermaid",
  princes: "princess",
  confeti: "confetti",
  streemers: "streamer",
  tableware: "tableware",
  napkin: "napkins",
  plate: "plates",
  banner: "banners",
  candel: "candle",
  candels: "candle",
  helum: "helium",
};

// Extra terms appended (OR-ish, via the tsquery) so shop language matches
// however customers phrase it.
export const SYNONYM_MAP: Record<string, string[]> = {
  mylar: ["foil"],
  foil: ["mylar"],
  numbers: ["number"],
  number: ["numbers"],
  helium: ["balloon"],
  bouquet: ["bouquets"],
  arch: ["garland"],
  garland: ["arch"],
  wig: ["wigs"],
  mask: ["masks"],
  props: ["prop"],
  animatronic: ["animated"],
  animatronics: ["animated"],
  cups: ["cup"],
  plates: ["plate"],
  napkins: ["napkin"],
  tablecloth: ["table cover"],
  centerpiece: ["centerpieces"],
  gender: ["reveal"],
  "baby shower": ["baby"],
  quince: ["quinceanera"],
  sweet16: ["sweet 16"],
};

const stripAccents = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export function correctTypos(query: string): string {
  const words = stripAccents(query.toLowerCase()).split(/\s+/).filter(Boolean);
  const whole = words.join(" ");
  if (TYPO_MAP[whole]) return TYPO_MAP[whole];
  return words.map((w) => TYPO_MAP[w] ?? w).join(" ");
}

/** Corrects typos and appends known synonyms for better recall. */
export function expandSearchQuery(query: string): string {
  const corrected = correctTypos(query);
  const words = corrected.split(/\s+/).filter(Boolean);
  const extras: string[] = [];
  for (const w of words) {
    for (const syn of SYNONYM_MAP[w] ?? []) {
      if (!words.includes(syn)) extras.push(syn);
    }
  }
  // Keep the query tight — the ranked search ANDs terms, so we only return
  // the corrected words. Synonyms are handled by the caller when a strict
  // search returns nothing.
  return words.slice(0, 6).join(" ");
}

/** Alternative queries to try when the primary search finds nothing. */
export function fallbackQueries(query: string): string[] {
  const corrected = correctTypos(query);
  const words = corrected.split(/\s+/).filter(Boolean);
  const out: string[] = [];
  if (corrected !== query.toLowerCase().trim()) out.push(corrected);
  for (const w of words) {
    for (const syn of SYNONYM_MAP[w] ?? []) {
      out.push(words.map((x) => (x === w ? syn : x)).join(" "));
    }
  }
  // Progressive relaxation: drop the last word, then keep only the longest word.
  if (words.length > 1) {
    out.push(words.slice(0, -1).join(" "));
    const longest = [...words].sort((a, b) => b.length - a.length)[0];
    if (longest) out.push(longest);
  }
  return [...new Set(out)].filter((q) => q.length >= 2).slice(0, 4);
}
