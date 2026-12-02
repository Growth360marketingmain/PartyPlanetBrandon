import santaWave from "@/assets/product-videos/santa_card_wave.mp4.asset.json";
/**
 * Homepage category tiles and feature cards. Each picture is a real catalog
 * product photo (white-background product shots from the Woo media host) so
 * the homepage matches the shop's product cards. Update a photo by pasting a
 * product's main image URL; links must point at existing shop routes.
 */
const MEDIA = "https://backendpartyplanetbrandon.com/wp-content/uploads";

export type HomeTile = { label: string; href: string; image: string; alt: string };

export const homeCategoryTiles = (christmas: boolean): HomeTile[] => [
  {
    label: "Balloons",
    href: "/shop/balloons",
    image: `${MEDIA}/2026/07/ChatGPT-Image-May-11-2026-04_17_42-PM.jpg`,
    alt: "34 inch gold number 1 foil balloon",
  },
  {
    label: "Balloon Bouquets",
    href: "/shop/balloons/bouquets",
    image: `${MEDIA}/2026/07/Ballooon-Bouquets-1.png`,
    alt: "Black and gold Happy Birthday balloon bouquet",
  },
  {
    label: "Costumes",
    href: "/shop/costumes",
    image: `${MEDIA}/2026/10/31491-3-scaled.jpg`,
    alt: "Pirate swashbuckler costume",
  },
  {
    label: "Party Supplies",
    href: "/shop/party-supplies",
    image: `${MEDIA}/2026/07/il_1080xN-3945164758_87ck-jpg.jpg`,
    alt: "Gold foil door curtain",
  },
  {
    label: "Birthdays",
    href: "/shop/birthdays",
    image: `${MEDIA}/2026/07/Screenshot-2026-06-29-at-4-48-59-PM.jpg`,
    alt: "Happy Birthday round foil balloon with a bow",
  },
  christmas
    ? {
        label: "Christmas",
        href: "/shop/seasonal-holiday",
        image: `${MEDIA}/2026/07/eyJ3Ijo2MDAsImgiOjYwMCwic2NvcGUiOiJhcHAifQ_720x_a134be5c-bf8c-42ac-b399-9ac5c8fe9e29.jpg`,
        alt: "Red-nosed reindeer foil balloon",
      }
    : {
        label: "Seasonal",
        href: "/shop/seasonal",
        image: `${MEDIA}/2026/07/eyJ3Ijo2MDAsImgiOjYwMCwic2NvcGUiOiJhcHAifQ_720x_a134be5c-bf8c-42ac-b399-9ac5c8fe9e29.jpg`,
        alt: "Red-nosed reindeer foil balloon",
      },
];

export type HomeFeature = {
  eyebrow: string;
  title: string;
  body: string;
  cta: string;
  href: string;
  image: string;
  alt: string;
  /** Optional silent looping clip (white background) shown over the photo. */
  video?: string;
};

export const homeFeatures = (christmas: boolean): HomeFeature[] => [
  {
    eyebrow: "Made in Brandon",
    title: "Custom bouquets",
    body: "Pick your colors and we hand-build it in our store. Choose scheduled local delivery or free pickup.",
    cta: "Customize a bouquet",
    href: "/shop/balloons/bouquets",
    image: `${MEDIA}/2026/07/Ballooon-Bouquets-1-5.jpg`,
    alt: "Blue and yellow balloon bouquet with a weight",
  },
  christmas
    ? {
        eyebrow: "Holiday costumes",
        title: "Santa suits & more",
        body: "Classic Santa suits, elf outfits, hats and beards for parties, photos and visits.",
        cta: "Shop Santa suits",
        href: "/search?q=santa",
        image: `${MEDIA}/2026/08/7509_2.jpg`,
        alt: "Adult Santa suit costume",
        video: santaWave.url,
      }
    : {
        eyebrow: "Big moments",
        title: "Number & letter balloons",
        body: "Giant foil numbers and letters for birthdays, graduations and milestones.",
        cta: "Shop foil balloons",
        href: "/shop/balloons",
        image: `${MEDIA}/2026/07/ChatGPT-Image-May-11-2026-04_17_42-PM.jpg`,
        alt: "34 inch gold number 1 foil balloon",
      },
  christmas
    ? {
        eyebrow: "Countdown to 2027",
        title: "New Year's Eve party",
        body: "Champagne balloons, hats, noisemakers and gold decor.",
        cta: "Shop New Year's",
        href: "/shop/seasonal/new-years",
        image: `${MEDIA}/2026/07/Mylar-Ba-1-16-.png`,
        alt: "Champagne bottle AirLoonz balloon",
      }
    : {
        eyebrow: "Dress up",
        title: "Costumes & wigs",
        body: "Costumes, wigs and accessories for every party.",
        cta: "Shop costumes",
        href: "/shop/costumes",
        image: `${MEDIA}/2026/10/31491-3-scaled.jpg`,
        alt: "Pirate swashbuckler costume",
      },
];
