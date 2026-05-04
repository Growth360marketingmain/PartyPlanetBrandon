// Shared product normalizer: turns raw Woo payload + title into structured
// filterable attributes. Designed to run during sync upserts.
//
// Philosophy: tolerate messy data. Title parsing is the primary signal because
// only ~4% of products have proper Woo attributes set.

// ──────────────────────────────────────────────────────────────────────────────
// Dictionaries (sensible defaults — refine over time)
// ──────────────────────────────────────────────────────────────────────────────

// color_exact → color_family. Keep keys lowercased.
const COLOR_MAP: Record<string, { exact: string; family: string }> = {
  // pinks
  "hot pink": { exact: "Hot Pink", family: "Pink" },
  "fuchsia": { exact: "Fuchsia", family: "Pink" },
  "magenta": { exact: "Magenta", family: "Pink" },
  "blush": { exact: "Blush", family: "Pink" },
  "rose gold": { exact: "Rose Gold", family: "Pink" },
  "rose": { exact: "Rose", family: "Pink" },
  "light pink": { exact: "Light Pink", family: "Pink" },
  "baby pink": { exact: "Baby Pink", family: "Pink" },
  "pastel pink": { exact: "Pastel Pink", family: "Pink" },
  "pink": { exact: "Pink", family: "Pink" },
  // reds
  "red": { exact: "Red", family: "Red" },
  "burgundy": { exact: "Burgundy", family: "Red" },
  "maroon": { exact: "Maroon", family: "Red" },
  "crimson": { exact: "Crimson", family: "Red" },
  "ruby": { exact: "Ruby", family: "Red" },
  "cherry": { exact: "Cherry", family: "Red" },
  "scarlet": { exact: "Scarlet", family: "Red" },
  // oranges
  "orange": { exact: "Orange", family: "Orange" },
  "coral": { exact: "Coral", family: "Orange" },
  "peach": { exact: "Peach", family: "Orange" },
  "tangerine": { exact: "Tangerine", family: "Orange" },
  "rust": { exact: "Rust", family: "Orange" },
  // yellows
  "yellow": { exact: "Yellow", family: "Yellow" },
  "gold": { exact: "Gold", family: "Yellow" },
  "mustard": { exact: "Mustard", family: "Yellow" },
  "lemon": { exact: "Lemon", family: "Yellow" },
  // greens
  "green": { exact: "Green", family: "Green" },
  "lime": { exact: "Lime", family: "Green" },
  "kelly green": { exact: "Kelly Green", family: "Green" },
  "emerald": { exact: "Emerald", family: "Green" },
  "forest": { exact: "Forest Green", family: "Green" },
  "forest green": { exact: "Forest Green", family: "Green" },
  "mint": { exact: "Mint", family: "Green" },
  "sage": { exact: "Sage", family: "Green" },
  "olive": { exact: "Olive", family: "Green" },
  "hunter green": { exact: "Hunter Green", family: "Green" },
  "neon green": { exact: "Neon Green", family: "Green" },
  // blues
  "blue": { exact: "Blue", family: "Blue" },
  "navy": { exact: "Navy", family: "Blue" },
  "royal blue": { exact: "Royal Blue", family: "Blue" },
  "royal": { exact: "Royal Blue", family: "Blue" },
  "light blue": { exact: "Light Blue", family: "Blue" },
  "baby blue": { exact: "Baby Blue", family: "Blue" },
  "powder blue": { exact: "Powder Blue", family: "Blue" },
  "sky blue": { exact: "Sky Blue", family: "Blue" },
  "turquoise": { exact: "Turquoise", family: "Blue" },
  "teal": { exact: "Teal", family: "Blue" },
  "aqua": { exact: "Aqua", family: "Blue" },
  "cyan": { exact: "Cyan", family: "Blue" },
  "caribbean": { exact: "Caribbean Blue", family: "Blue" },
  "caribbean blue": { exact: "Caribbean Blue", family: "Blue" },
  "cobalt": { exact: "Cobalt", family: "Blue" },
  // purples
  "purple": { exact: "Purple", family: "Purple" },
  "lavender": { exact: "Lavender", family: "Purple" },
  "lilac": { exact: "Lilac", family: "Purple" },
  "violet": { exact: "Violet", family: "Purple" },
  "plum": { exact: "Plum", family: "Purple" },
  "eggplant": { exact: "Eggplant", family: "Purple" },
  // browns
  "brown": { exact: "Brown", family: "Brown" },
  "tan": { exact: "Tan", family: "Brown" },
  "beige": { exact: "Beige", family: "Brown" },
  "chocolate": { exact: "Chocolate", family: "Brown" },
  "kraft": { exact: "Kraft", family: "Brown" },
  // neutrals
  "white": { exact: "White", family: "White" },
  "ivory": { exact: "Ivory", family: "White" },
  "cream": { exact: "Cream", family: "White" },
  "pearl": { exact: "Pearl", family: "White" },
  "black": { exact: "Black", family: "Black" },
  "gray": { exact: "Gray", family: "Gray" },
  "grey": { exact: "Gray", family: "Gray" },
  "silver": { exact: "Silver", family: "Gray" },
  "charcoal": { exact: "Charcoal", family: "Gray" },
  // multi
  "multi": { exact: "Multi", family: "Multi" },
  "multicolor": { exact: "Multi", family: "Multi" },
  "multi-color": { exact: "Multi", family: "Multi" },
  "rainbow": { exact: "Rainbow", family: "Multi" },
  "assorted": { exact: "Assorted", family: "Multi" },
  "iridescent": { exact: "Iridescent", family: "Multi" },
  "holographic": { exact: "Holographic", family: "Multi" },
  "metallic": { exact: "Metallic", family: "Multi" },
  "neon": { exact: "Neon", family: "Multi" },
};

// Sort by length desc so multi-word colors match before substrings ("hot pink" before "pink").
const COLOR_KEYS = Object.keys(COLOR_MAP).sort((a, b) => b.length - a.length);

const FINISHES = ["matte", "gloss", "glossy", "satin", "metallic", "pearl", "chrome", "shiny", "glitter"];

// Brands commonly seen on balloons / party supply lines
const BRAND_KEYWORDS = [
  "Tuftex", "Qualatex", "Sempertex", "Anagram", "Betallatex", "Betallic",
  "Gemar", "Kalisan", "PartyDeco", "Unique", "Amscan", "Creative Converting",
  "Wilton", "Hallmark", "Disney", "Pioneer",
];
const BRAND_LC = BRAND_KEYWORDS.map((b) => b.toLowerCase());

// Themes & characters (free-form; expand over time)
const THEME_KEYWORDS: Record<string, string> = {
  "unicorn": "Unicorn", "mermaid": "Mermaid", "dinosaur": "Dinosaur", "dino": "Dinosaur",
  "princess": "Princess", "pirate": "Pirate", "superhero": "Superhero",
  "sports": "Sports", "football": "Sports", "basketball": "Sports", "baseball": "Sports",
  "soccer": "Sports", "hockey": "Sports", "golf": "Sports",
  "fairy": "Fairy", "rainbow": "Rainbow", "space": "Space", "outer space": "Space",
  "jungle": "Jungle", "safari": "Safari", "farm": "Farm", "animal": "Animal",
  "construction": "Construction", "transportation": "Transportation",
  "tropical": "Tropical", "luau": "Tropical", "hawaiian": "Tropical",
  "western": "Western", "cowboy": "Western", "fishing": "Outdoors",
  "fiesta": "Fiesta", "boho": "Boho", "rustic": "Rustic", "vintage": "Vintage",
  "elegant": "Elegant", "glam": "Glam", "disco": "Disco", "retro": "Retro",
  "harry potter": "Harry Potter", "star wars": "Star Wars",
};

// Licensed properties / characters → license is the IP, character is the figure
const LICENSE_MAP: Array<{ match: RegExp; license: string; character?: string }> = [
  { match: /\b101 dalmatian/i, license: "101 Dalmatians", character: "Dalmatian" },
  { match: /\bfrozen\b/i, license: "Frozen" },
  { match: /\belsa\b/i, license: "Frozen", character: "Elsa" },
  { match: /\banna\b/i, license: "Frozen", character: "Anna" },
  { match: /\bmickey\b/i, license: "Disney", character: "Mickey Mouse" },
  { match: /\bminnie\b/i, license: "Disney", character: "Minnie Mouse" },
  { match: /\bharry potter\b/i, license: "Harry Potter" },
  { match: /\bstar wars\b/i, license: "Star Wars" },
  { match: /\bspider[- ]?man\b/i, license: "Marvel", character: "Spider-Man" },
  { match: /\bbatman\b/i, license: "DC", character: "Batman" },
  { match: /\bsuperman\b/i, license: "DC", character: "Superman" },
  { match: /\bbarbie\b/i, license: "Barbie", character: "Barbie" },
  { match: /\bpaw patrol\b/i, license: "Paw Patrol" },
  { match: /\bbluey\b/i, license: "Bluey", character: "Bluey" },
  { match: /\bpokemon\b/i, license: "Pokemon" },
  { match: /\bsonic\b/i, license: "Sonic", character: "Sonic" },
  { match: /\bmario\b/i, license: "Super Mario", character: "Mario" },
  { match: /\bbo peep\b/i, license: "Toy Story", character: "Bo Peep" },
  { match: /\btoy story\b/i, license: "Toy Story" },
  { match: /\bcatnap\b/i, license: "Smiling Critters", character: "CatNap" },
  { match: /\bbluey\b/i, license: "Bluey" },
];

// Occasions
const OCCASION_KEYWORDS: Record<string, string> = {
  "birthday": "Birthday", "bday": "Birthday",
  "wedding": "Wedding", "bridal": "Wedding", "bachelorette": "Bachelorette",
  "baby shower": "Baby Shower", "gender reveal": "Gender Reveal",
  "graduation": "Graduation", "grad": "Graduation",
  "anniversary": "Anniversary",
  "retirement": "Retirement",
  "engagement": "Engagement",
  "halloween": "Halloween",
  "christmas": "Christmas", "xmas": "Christmas",
  "thanksgiving": "Thanksgiving",
  "valentine": "Valentine's Day", "valentines": "Valentine's Day",
  "easter": "Easter",
  "new year": "New Year", "nye": "New Year",
  "fourth of july": "4th of July", "4th of july": "4th of July", "july 4": "4th of July", "patriotic": "4th of July",
  "st patrick": "St. Patrick's Day",
  "mother's day": "Mother's Day", "mothers day": "Mother's Day",
  "father's day": "Father's Day", "fathers day": "Father's Day",
  "hanukkah": "Hanukkah",
};

// Holidays (subset of occasions but separately filterable for the Seasonal page)
const HOLIDAY_KEYS = new Set([
  "Halloween", "Christmas", "Thanksgiving", "Valentine's Day", "Easter",
  "New Year", "4th of July", "St. Patrick's Day", "Hanukkah",
]);

const COSTUME_AGE_GROUPS: Array<{ match: RegExp; age: string; gender?: string }> = [
  { match: /\binfant\b/i, age: "Infant" },
  { match: /\btoddler\b/i, age: "Toddler" },
  { match: /\bchild\b|\bkids?\b|\bboys?\b|\bgirls?\b/i, age: "Child" },
  { match: /\bteen\b/i, age: "Teen" },
  { match: /\badult\b|\bmen'?s?\b|\bwomen'?s?\b|\bmens\b|\bwomens\b/i, age: "Adult" },
];

function detectGender(text: string): string | null {
  if (/\b(women'?s?|womens|girls?|female|miss|ms\.|lady|ladies)\b/i.test(text)) return "Female";
  if (/\b(men'?s?|mens|boys?|male|mr\.|sir)\b/i.test(text)) return "Male";
  if (/\bunisex\b/i.test(text)) return "Unisex";
  return null;
}

const MATERIALS = [
  "Latex", "Foil", "Mylar", "Bubble", "Vinyl", "Plastic", "Paper", "Cardboard",
  "Fabric", "Cotton", "Polyester", "Satin", "Velvet", "Wood", "Metal", "Glass",
  "Ceramic", "Acrylic",
];

const BALLOON_TYPES: Array<{ match: RegExp; type: string }> = [
  { match: /\bfoil\b|\bmylar\b/i, type: "Foil" },
  { match: /\blatex\b/i, type: "Latex" },
  { match: /\bbubble\b/i, type: "Bubble" },
  { match: /\borb\b/i, type: "Orb" },
  { match: /\bnumber\b/i, type: "Number" },
  { match: /\bletter\b/i, type: "Letter" },
];

// ──────────────────────────────────────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────────────────────────────────────

const lower = (s: string) => s.toLowerCase();
const dedupe = <T>(arr: T[]) => Array.from(new Set(arr.filter((v) => v != null && v !== "")));

function decodeEntities(s: string) {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&gt;/g, ">")
    .replace(/&lt;/g, "<")
    .replace(/&nbsp;/g, " ");
}

function extractColors(text: string) {
  const t = ` ${lower(text)} `;
  const exact: string[] = [];
  const family: string[] = [];
  const consumed = new Set<string>();
  for (const key of COLOR_KEYS) {
    const re = new RegExp(`(?<![a-z])${key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![a-z])`, "g");
    if (re.test(t) && !consumed.has(key)) {
      consumed.add(key);
      const v = COLOR_MAP[key];
      exact.push(v.exact);
      family.push(v.family);
    }
  }
  return { color_exact: dedupe(exact), color_family: dedupe(family) };
}

// Size patterns: "11 inch", "11"", "9-12"", "16-19"", "S/M", "Large", "3T-4T", "8 to 10"
function extractSizes(text: string): { sizes: string[]; sizeGroup: string | null } {
  const sizes: string[] = [];
  const t = decodeEntities(text);

  // Inch / foot dimensions: 11", 11 inch, 11in, 9-12", 16-19", 2ft, 3 ft
  const inchRe = /(\d{1,3})(?:\s*-\s*(\d{1,3}))?\s*(?:"|''|in\b|inch(?:es)?\b)/gi;
  for (const m of t.matchAll(inchRe)) {
    const a = m[1], b = m[2];
    sizes.push(b ? `${a}-${b}"` : `${a}"`);
  }
  const footRe = /(\d{1,3})\s*(?:'|ft\b|feet\b|foot\b)/gi;
  for (const m of t.matchAll(footRe)) sizes.push(`${m[1]}ft`);

  // Toddler sizes 3T-4T, 4T-6T
  const toddlerRe = /\b(\d{1,2}T)\s*(?:-|to)\s*(\d{1,2}T)\b/gi;
  for (const m of t.matchAll(toddlerRe)) sizes.push(`${m[1]}-${m[2]}`);

  // Adult/child apparel sizes range "8 to 10", "10-12"
  const apparelRangeRe = /\b(\d{1,2})\s*(?:to|-)\s*(\d{1,2})\b/gi;
  for (const m of t.matchAll(apparelRangeRe)) {
    const a = parseInt(m[1], 10), b = parseInt(m[2], 10);
    if (a <= 24 && b <= 24 && b > a) sizes.push(`${a}-${b}`);
  }

  // Standard letter sizes
  const letterRe = /\b(XS|S|M|L|XL|XXL|XXXL|2XL|3XL|4XL|small|medium|large|x-?large|xx-?large)\b/gi;
  let group: string | null = null;
  for (const m of t.matchAll(letterRe)) {
    const v = m[1].toUpperCase().replace("-", "");
    const map: Record<string, string> = {
      XS: "XS", S: "S", M: "M", L: "L", XL: "XL", XXL: "XXL", XXXL: "XXXL",
      "2XL": "XXL", "3XL": "XXXL", "4XL": "4XL",
      SMALL: "S", MEDIUM: "M", LARGE: "L", XLARGE: "XL", XXLARGE: "XXL",
    };
    const norm = map[v] ?? v;
    sizes.push(norm);
    group = norm;
  }

  return { sizes: dedupe(sizes), sizeGroup: group };
}

// Pack count: "24ct", "24 ct", "24 pack", "Pack of 24", "24-Count", "1 PC"
function extractPackCount(text: string): number | null {
  const t = decodeEntities(text);
  const patterns = [
    /(\d{1,4})\s*(?:ct|count|cnt)\b/i,
    /(\d{1,4})\s*(?:pk|pack|piece|pcs?)\b/i,
    /\bpack\s*of\s*(\d{1,4})\b/i,
    /\b(\d{1,4})\s*[-/]\s*pack\b/i,
  ];
  for (const re of patterns) {
    const m = t.match(re);
    if (m) {
      const n = parseInt(m[1], 10);
      if (Number.isFinite(n) && n > 0 && n < 10000) return n;
    }
  }
  return null;
}

function extractFromKeywordMap(text: string, map: Record<string, string>): string[] {
  const t = ` ${lower(text)} `;
  const out: string[] = [];
  for (const key of Object.keys(map)) {
    const re = new RegExp(`(?<![a-z])${key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![a-z])`);
    if (re.test(t)) out.push(map[key]);
  }
  return dedupe(out);
}

function extractBrand(text: string, currentBrand: string | null): string | null {
  if (currentBrand) return currentBrand;
  const t = lower(text);
  for (let i = 0; i < BRAND_LC.length; i++) {
    if (t.includes(BRAND_LC[i])) return BRAND_KEYWORDS[i];
  }
  return null;
}

function extractMaterials(text: string): string[] {
  const t = ` ${lower(text)} `;
  return dedupe(MATERIALS.filter((m) => t.includes(` ${lower(m)} `) || t.includes(` ${lower(m)},`)));
}

function extractFinish(text: string): string | null {
  const t = lower(text);
  for (const f of FINISHES) if (new RegExp(`\\b${f}\\b`, "i").test(t)) return f.charAt(0).toUpperCase() + f.slice(1);
  return null;
}

function extractBalloonType(text: string): string | null {
  for (const b of BALLOON_TYPES) if (b.match.test(text)) return b.type;
  return null;
}

function extractInflationType(text: string): string | null {
  if (/\bair[- ]?fill\b/i.test(text)) return "Air-fill Only";
  if (/\bhelium\b/i.test(text)) return "Helium";
  return null;
}

function extractDecade(text: string): string | null {
  const m = text.match(/\b(20s|30s|40s|50s|60s|70s|80s|90s|2000s)\b/i);
  return m ? m[1].toUpperCase().replace("S", "s") : null;
}

function extractAgeGroup(text: string): { age: string | null } {
  for (const a of COSTUME_AGE_GROUPS) if (a.match.test(text)) return { age: a.age };
  return { age: null };
}

function extractLicense(text: string): { license: string[]; character: string[] } {
  const lic: string[] = [];
  const ch: string[] = [];
  for (const l of LICENSE_MAP) {
    if (l.match.test(text)) {
      lic.push(l.license);
      if (l.character) ch.push(l.character);
    }
  }
  return { license: dedupe(lic), character: dedupe(ch) };
}

function categoryFamily(slugs: string[]): {
  productType: string | null;
  isBalloon: boolean;
  isCostume: boolean;
  isSeasonal: boolean;
  isCandy: boolean;
  isDecor: boolean;
  isTableware: boolean;
  isCustomPrint: boolean;
} {
  const s = slugs.map((x) => x.toLowerCase());
  const has = (kw: string) => s.some((x) => x.includes(kw));
  const isBalloon = has("balloon");
  const isCostume = has("costume");
  const isSeasonal = has("season") || has("holiday") || has("halloween") || has("christmas");
  const isCandy = has("candy") || has("favor");
  const isDecor = has("decor");
  const isTableware = has("tablew") || has("plate") || has("napkin") || has("cup") || has("cater");
  const isCustomPrint = has("custom") || has("print");
  let productType: string | null = null;
  if (isBalloon) productType = "Balloon";
  else if (isCostume) productType = "Costume";
  else if (isTableware) productType = "Tableware";
  else if (isDecor) productType = "Decoration";
  else if (isCandy) productType = "Candy/Favor";
  else if (isSeasonal) productType = "Seasonal";
  else if (isCustomPrint) productType = "Custom Print";
  return { productType, isBalloon, isCostume, isSeasonal, isCandy, isDecor, isTableware, isCustomPrint };
}

// ──────────────────────────────────────────────────────────────────────────────
// Main
// ──────────────────────────────────────────────────────────────────────────────

export interface NormalizedAttrs {
  sku: string | null;
  brand: string | null;
  product_type_norm: string | null;
  color_family: string[];
  color_exact: string[];
  finish: string | null;
  size_norm: string[];
  size_group: string | null;
  pack_count: number | null;
  material: string[];
  shape: string | null;
  theme: string[];
  character_name: string[];
  license: string[];
  occasion: string[];
  holiday: string[];
  season: string | null;
  decade: string | null;
  audience_gender: string | null;
  age_group: string | null;
  balloon_type: string | null;
  inflation_type: string | null;
  indoor_outdoor: string | null;
  placement: string | null;
  reusable_disposable: string | null;
  tags_norm: string[];
  dietary: string[];
  flavor: string[];
  search_text: string;
}

export function normalizeProduct(p: any, categorySlugs: string[]): NormalizedAttrs {
  const title = decodeEntities(String(p?.name ?? ""));
  const shortDesc = decodeEntities(String(p?.short_description ?? "").replace(/<[^>]+>/g, " "));
  const tags: string[] = Array.isArray(p?.tags) ? p.tags.map((t: any) => decodeEntities(String(t?.name ?? ""))).filter(Boolean) : [];
  const attrs: any[] = Array.isArray(p?.attributes) ? p.attributes : [];
  const sku = (p?.sku ?? "").toString().trim() || null;

  // Combined corpus we scan for keyword-based extraction
  const corpus = [title, shortDesc, tags.join(" "), categorySlugs.join(" ")].join(" \n ");

  // Pull values from explicit Woo attributes first
  const attrColors: string[] = [];
  const attrSizes: string[] = [];
  const attrMaterials: string[] = [];
  for (const a of attrs) {
    const name = String(a?.name ?? "").toLowerCase();
    const opts: string[] = Array.isArray(a?.options) ? a.options.map((x: any) => decodeEntities(String(x))) : [];
    if (name.includes("color") || name.includes("colour")) attrColors.push(...opts);
    if (name.includes("size")) attrSizes.push(...opts);
    if (name.includes("material")) attrMaterials.push(...opts);
  }

  const colorSrc = [title, ...attrColors, shortDesc].join(" ");
  const colors = extractColors(colorSrc);

  const sizeSrc = [title, ...attrSizes].join(" ");
  const sizes = extractSizes(sizeSrc);

  const themeArr = extractFromKeywordMap(corpus, THEME_KEYWORDS);
  const occasionArr = extractFromKeywordMap(corpus, OCCASION_KEYWORDS);
  const holidayArr = occasionArr.filter((o) => HOLIDAY_KEYS.has(o));

  const lic = extractLicense(corpus);

  const family = categoryFamily(categorySlugs);
  const ageInfo = family.isCostume ? extractAgeGroup(title) : { age: null as string | null };
  const gender = family.isCostume ? detectGender(title) : null;

  const balloonType = family.isBalloon ? extractBalloonType(title) : null;
  const inflation = family.isBalloon ? extractInflationType(corpus) : null;

  const materialsExplicit = attrMaterials.length
    ? dedupe(attrMaterials.map((m) => m.trim()).filter(Boolean))
    : extractMaterials(corpus);

  // Tags normalized: title-case, deduped
  const tagsNorm = dedupe([...tags, ...themeArr, ...occasionArr]);

  const indoorOutdoor =
    /\boutdoor\b/i.test(corpus) && /\bindoor\b/i.test(corpus) ? "Both" :
    /\boutdoor\b/i.test(corpus) ? "Outdoor" :
    /\bindoor\b/i.test(corpus) ? "Indoor" : null;

  const placement =
    /\bhanging\b/i.test(corpus) ? "Hanging" :
    /\bwall\b/i.test(corpus) ? "Wall" :
    /\btable\s*top\b|\btabletop\b/i.test(corpus) ? "Table" :
    /\bfloor\b/i.test(corpus) ? "Floor" : null;

  const reusable =
    /\breusable\b/i.test(corpus) ? "Reusable" :
    /\bdisposable\b/i.test(corpus) ? "Disposable" : null;

  // Dietary keywords
  const dietary: string[] = [];
  if (/\bnut[- ]?free\b/i.test(corpus)) dietary.push("Nut-Free");
  if (/\bgluten[- ]?free\b/i.test(corpus)) dietary.push("Gluten-Free");
  if (/\bvegan\b/i.test(corpus)) dietary.push("Vegan");
  if (/\bkosher\b/i.test(corpus)) dietary.push("Kosher");
  if (/\bsugar[- ]?free\b/i.test(corpus)) dietary.push("Sugar-Free");

  // Flavor (only meaningful for candy)
  const FLAVORS = ["Chocolate", "Vanilla", "Strawberry", "Mint", "Cherry", "Sour", "Watermelon", "Bubblegum", "Lemon", "Orange", "Grape"];
  const flavor = family.isCandy
    ? dedupe(FLAVORS.filter((f) => new RegExp(`\\b${f}\\b`, "i").test(corpus)))
    : [];

  const searchText = [
    title,
    sku ?? "",
    categorySlugs.join(" "),
    tagsNorm.join(" "),
    colors.color_exact.join(" "),
    colors.color_family.join(" "),
    sizes.sizes.join(" "),
    themeArr.join(" "),
    occasionArr.join(" "),
    lic.license.join(" "),
    lic.character.join(" "),
  ].filter(Boolean).join(" ");

  return {
    sku,
    brand: extractBrand(corpus, null),
    product_type_norm: family.productType,
    color_family: colors.color_family,
    color_exact: colors.color_exact,
    finish: extractFinish(corpus),
    size_norm: sizes.sizes,
    size_group: sizes.sizeGroup,
    pack_count: extractPackCount(corpus),
    material: materialsExplicit,
    shape: family.isBalloon
      ? (/\bheart\b/i.test(corpus) ? "Heart"
        : /\bstar\b/i.test(corpus) ? "Star"
        : /\bnumber\b/i.test(corpus) ? "Number"
        : /\bletter\b/i.test(corpus) ? "Letter"
        : "Round")
      : null,
    theme: themeArr,
    character_name: lic.character,
    license: lic.license,
    occasion: occasionArr,
    holiday: holidayArr,
    season: null,
    decade: extractDecade(title),
    audience_gender: gender,
    age_group: ageInfo.age,
    balloon_type: balloonType,
    inflation_type: inflation,
    indoor_outdoor: indoorOutdoor,
    placement,
    reusable_disposable: reusable,
    tags_norm: tagsNorm,
    dietary,
    flavor,
    search_text: searchText,
  };
}