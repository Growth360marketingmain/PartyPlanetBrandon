/**
 * Customer-facing product names. Some bouquet listings use internal shop
 * labels ("#17 Bouquet C"). Shoppers and search engines get a descriptive
 * name, and the "#17" code stays at the end as the item number.
 * Only display text changes; IDs, slugs and prices are untouched.
 */
const LETTER_BOUQUET = /^#(\d+)\s+(Floor\s+)?Bouquet\s+([A-Z])\.?$/i;

export function displayName(name: string): string {
  const raw = (name ?? "").trim();
  const m = raw.match(LETTER_BOUQUET);
  if (!m) return raw;
  const [, num, floor, letter] = m;
  const kind = floor ? "Floor Balloon Bouquet" : "Balloon Bouquet";
  return `${kind} – Style ${letter.toUpperCase()} (#${num})`;
}
