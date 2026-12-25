// Editorial SEO copy + FAQs for top category landing pages, keyed by the
// first /shop/<segment>. Facts must match store rules (memory): latex/loose
// balloons no local delivery, inflated foil pickup only, bouquets delivered,
// 75-driving-mile delivery radius, final-sale balloons & costumes.

export type CategoryFaq = { q: string; a: string };
export type CategorySeo = { intro: string; tips?: string[]; faqs: CategoryFaq[] };

const PICKUP: CategoryFaq = {
  q: "Can I pick up my order in Brandon?",
  a: "Yes. Choose in-store pickup at checkout and pick a time at Party Planet, 939 Oakfield Dr, Brandon, FL 33511. Orders are usually ready within 24 hours, and same-day pickup times are shown when available.",
};
const DELIVERY: CategoryFaq = {
  q: "How far do you deliver?",
  a: "Assembled balloon bouquets can be delivered on a scheduled date anywhere within 75 driving miles of our Brandon store, including Tampa, Riverview, Valrico and Plant City. Enter your full address at checkout for an exact price.",
};
const HELIUM: CategoryFaq = {
  q: "Do you inflate balloons with helium?",
  a: "Yes. Foil balloons can be ordered inflated for an added fee by size, and inflated balloons are pickup only. Non-inflated foil balloons can ship or be picked up. 16-inch letter and number balloons are filled with air only and do not float. Latex balloons are sold by the bag, uninflated.",
};
const FINAL: CategoryFaq = {
  q: "Can I return balloons or costumes?",
  a: "Balloons, custom items, costumes, wigs and masks are final sale. Please check sizes and details before ordering, or call us at (813) 324-7325 with questions.",
};
const CONTACT: CategoryFaq = {
  q: "Can I see items in the store first?",
  a: "Absolutely. Visit Party Planet at 939 Oakfield Dr, Brandon, FL or call (813) 324-7325 to check on a specific item.",
};

const SEO: Record<string, CategorySeo> = {
  balloons: {
    intro:
      "Party Planet is Brandon, FL's balloon shop for latex, foil, number, letter and character balloons. Order online for in-store pickup with helium inflation, or ship non-inflated foil balloons anywhere in the US.",
    tips: [
      "Order foil balloons inflated for a ready-to-go pickup.",
      "Pair number balloons with matching latex colors for birthdays and graduations.",
    ],
    faqs: [HELIUM, PICKUP, FINAL],
  },
  "balloon-bouquets": {
    intro:
      "Custom balloon bouquets built in our Brandon store for birthdays, graduations, baby showers and every celebration. Pick them up or schedule local delivery across Tampa Bay.",
    faqs: [DELIVERY, PICKUP, FINAL],
  },
  costumes: {
    intro:
      "Shop Halloween and party costumes for adults, kids and babies, plus wigs, masks, makeup and props, at Party Planet in Brandon, FL. Order online and pick up in store, or have it shipped.",
    tips: ["Measure first and check the size chart — costume sizes vary by brand."],
    faqs: [PICKUP, FINAL, CONTACT],
  },
  "party-supplies": {
    intro:
      "Everything for your party in one Brandon, FL store: plates, napkins, cups, decorations, favors and candles. Shop online for quick in-store pickup or nationwide shipping.",
    faqs: [PICKUP, HELIUM, CONTACT],
  },
  tableware: {
    intro:
      "Solid-color and themed tableware — plates, cups, napkins, cutlery and table covers — ready for pickup at our Brandon store or shipped to your door.",
    faqs: [PICKUP, CONTACT],
  },
  birthday: {
    intro:
      "Birthday party supplies in Brandon, FL: number balloons, themed tableware, banners, candles and favors for every age. Grab it all in one pickup.",
    faqs: [HELIUM, DELIVERY, PICKUP],
  },
  "baby-shower": {
    intro:
      "Baby shower and gender reveal supplies — balloons, bouquets, tableware and decorations — from Party Planet in Brandon, FL with pickup or local bouquet delivery.",
    faqs: [DELIVERY, HELIUM, PICKUP],
  },
  "new-years": {
    intro: "Ring in 2027 with New Year's balloons, party hats, noisemakers, confetti and sparkling decorations from Party Planet in Brandon, FL. Order online for pickup on an open day, or customize a bouquet for scheduled local delivery.",
    tips: ["Match black and gold decorations for a coordinated midnight celebration.", "Online ordering stays open during holiday closures; processing resumes when the store reopens."],
    faqs: [PICKUP, HELIUM, DELIVERY, FINAL],
  },
  seasonal: {
    intro:
      "Holiday decorations and party supplies for Halloween, Christmas, New Year's and more, in stock at Party Planet in Brandon, FL.",
    faqs: [PICKUP, FINAL],
  },
};

export function categorySeoFor(path: string[]): CategorySeo | null {
  for (let i = path.length - 1; i >= 0; i--) {
    const hit = SEO[path[i]];
    if (hit) return hit;
  }
  return null;
}
