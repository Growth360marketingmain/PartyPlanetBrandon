// Detects the real manufacturer for Product schema (brand column is mostly empty).
const BRANDS = [
  "Anagram", "Qualatex", "Betallic", "Sempertex", "Tuftex", "Gemar", "Kalisan",
  "Amscan", "Rubie's", "Rubies", "Disguise", "Unique", "Beistle", "Hallmark",
  "Creative Converting", "Northstar", "Convergram", "Grabo", "Spirit", "Fun World",
  "California Costumes", "Leg Avenue", "Seasons", "Forum Novelties",
];

export const STORE_ID = "https://partyplanetbrandon.com/#store";

export function detectBrand(name: string, brand?: string | null): string {
  if (brand && brand.trim()) return brand.trim();
  const n = ` ${name.toLowerCase()} `;
  for (const b of BRANDS) {
    const re = new RegExp(`\\b${b.toLowerCase().replace(/[.*+?^${}()|[\]\\']/g, "\\$&")}\\b`);
    if (re.test(n)) return b === "Rubies" ? "Rubie's" : b;
  }
  return "Party Planet Brandon";
}

export const STORE_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "PartyStore",
  "@id": STORE_ID,
  name: "Party Planet Brandon",
  url: "https://partyplanetbrandon.com",
  telephone: "+1-813-324-7325",
  address: {
    "@type": "PostalAddress",
    streetAddress: "939 Oakfield Dr",
    addressLocality: "Brandon",
    addressRegion: "FL",
    postalCode: "33511",
    addressCountry: "US",
  },
  areaServed: ["Brandon", "Tampa", "Riverview", "Valrico", "Seffner", "Plant City"].map((name) => ({ "@type": "City", name })),
};
