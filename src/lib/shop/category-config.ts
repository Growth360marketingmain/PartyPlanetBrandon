// Per-department editorial metadata for the universal /shop/* page template.
// Keyed by the first path segment (`/shop/<top>`). Anything not listed falls
// back to data derived from the live Woo catalog.

export type ShopPageMeta = {
  /** Optional override title. Falls back to the live category name. */
  title?: string;
  /** Short helpful description shown under the title. */
  description?: string;
  /** Placeholder for the in-page search input. */
  searchPlaceholder?: string;
};

const SHOP_PAGE_META: Record<string, ShopPageMeta> = {
  costumes: {
    description:
      "Shop costumes, wigs, masks, makeup, props, and accessories for every event.",
    searchPlaceholder: "Search in Costumes…",
  },
  balloons: {
    description:
      "Shop latex, foil, number balloons, airloonz, weights, ribbon, and balloon accessories.",
    searchPlaceholder: "Search balloons…",
  },
  "balloon-bouquets": {
    description:
      "Hand-built balloon bouquets for every occasion — pickup or local delivery.",
    searchPlaceholder: "Search bouquets…",
  },
  "party-supplies": {
    description:
      "Plates, napkins, cups, favors, decorations, candles, and celebration essentials.",
    searchPlaceholder: "Search party supplies…",
  },
  tableware: {
    description:
      "Plates, napkins, cups, cutlery, table covers, and serveware in every color.",
    searchPlaceholder: "Search tableware…",
  },
  seasonal: {
    description:
      "Halloween, Christmas, Easter, Valentine's, 4th of July — every holiday covered.",
    searchPlaceholder: "Search seasonal…",
  },
  "seasonal-holiday": {
    description:
      "Holiday decor, costumes, and party supplies for every season.",
    searchPlaceholder: "Search seasonal…",
  },
  "themes-occasions": {
    description:
      "Shop by character, movie, or theme — Bluey, Spider-Man, princesses, and more.",
    searchPlaceholder: "Search themes…",
  },
  birthday: {
    description:
      "Birthday balloons, banners, plates, decorations, and party favors.",
    searchPlaceholder: "Search birthdays…",
  },
  birthdays: {
    description:
      "Birthday balloons, banners, plates, decorations, and party favors.",
    searchPlaceholder: "Search birthdays…",
  },
  graduation: {
    description:
      "Graduation decor, balloons, banners, and tableware in every school color.",
    searchPlaceholder: "Search graduation…",
  },
  "shop-by-color": {
    description:
      "Find balloons, tableware, and decor in the exact color you need.",
    searchPlaceholder: "Search by color…",
  },
  sale: {
    title: "Sale",
    description: "Everything on sale, all in one place.",
    searchPlaceholder: "Search sale items…",
  },
};

/** Look up editorial metadata for the current /shop/* path. */
export function shopPageMetaFor(activePath: string[]): ShopPageMeta {
  const top = activePath[0];
  return (top && SHOP_PAGE_META[top]) || {};
}