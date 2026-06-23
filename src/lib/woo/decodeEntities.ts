/**
 * Decode common HTML entities found in WooCommerce-sourced strings
 * (category names, product titles, attribute labels, etc.).
 *
 * Woo returns names like `Birthdays &amp; Anniversaries` and
 * `Don&#8217;t Worry`. We decode these once at the data boundary
 * so the rest of the UI can render `name` directly.
 */
const NAMED: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  hellip: "…",
  ndash: "–",
  mdash: "—",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
  trade: "™",
  reg: "®",
  copy: "©",
};

export function decodeEntities(input: string | null | undefined): string {
  if (!input) return "";
  return input.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (match, ent: string) => {
    if (ent[0] === "#") {
      const hex = ent[1] === "x" || ent[1] === "X";
      const code = parseInt(ent.slice(hex ? 2 : 1), hex ? 16 : 10);
      if (Number.isFinite(code)) {
        try { return String.fromCodePoint(code); } catch { return match; }
      }
      return match;
    }
    return NAMED[ent.toLowerCase()] ?? match;
  });
}