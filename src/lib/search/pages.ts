/** Helpful non-product pages that should surface in search. */

export type PageSuggestion = {
  title: string;
  href: string;
  description: string;
  keywords: string[];
};

export const SEARCHABLE_PAGES: PageSuggestion[] = [
  {
    title: "Costume Size Guide",
    href: "/size-guide",
    description: "Measurements for infant, kids, women and men costumes",
    keywords: ["size", "sizing", "size guide", "measurements", "fit", "costume size", "chart"],
  },
  {
    title: "Balloon Color Chart",
    href: "/color-chart",
    description: "See every latex balloon color we carry",
    keywords: ["color", "colour", "color chart", "colors", "shades", "latex color"],
  },
  {
    title: "Balloon Menu & Pricing",
    href: "/balloon-menu",
    description: "Bouquets, arches and helium pricing",
    keywords: ["menu", "price", "pricing", "prices", "balloon menu", "cost", "bouquet price"],
  },
  {
    title: "Balloon Delivery",
    href: "/delivery",
    description: "Delivery areas, timing and pickup info",
    keywords: ["delivery", "deliver", "shipping", "pickup", "same day", "local"],
  },
  {
    title: "Returns & Policies",
    href: "/returns",
    description: "Return window and final-sale items",
    keywords: ["return", "returns", "refund", "exchange", "policy", "final sale"],
  },
  {
    title: "FAQs",
    href: "/faqs",
    description: "Answers about helium, orders and pickup",
    keywords: ["faq", "faqs", "question", "questions", "help", "hours", "helium"],
  },
  {
    title: "Contact & Store Hours",
    href: "/contact",
    description: "Call, visit or message the Brandon store",
    keywords: ["contact", "phone", "hours", "address", "location", "store", "open", "call"],
  },
  {
    title: "Custom Balloon Decor",
    href: "/balloon-decor-arches-columns",
    description: "Arches, columns and event installs",
    keywords: ["decor", "arch", "arches", "column", "garland", "install", "event", "custom"],
  },
  {
    title: "Helium Balloon Filling",
    href: "/helium-balloon-filling-brandon",
    description: "Bring your own balloons for helium fills",
    keywords: ["helium", "fill", "filling", "inflate", "inflation", "refill", "tank"],
  },
];

export function suggestPages(query: string, max = 3): PageSuggestion[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const words = q.split(/\s+/);
  const scored = SEARCHABLE_PAGES.map((page) => {
    let score = 0;
    for (const kw of page.keywords) {
      if (q === kw) score += 6;
      else if (q.includes(kw)) score += 4;
      else if (words.some((w) => w.length > 2 && kw.includes(w))) score += 2;
    }
    if (page.title.toLowerCase().includes(q)) score += 3;
    return { page, score };
  })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, max);
  return scored.map((s) => s.page);
}
