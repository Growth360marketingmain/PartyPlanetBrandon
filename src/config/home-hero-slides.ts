/** Homepage banner carousel slides. Photos are real catalog products composed on studio sets; links must be existing routes. */
import xmasWide from "@/assets/home-hero/xmas_peppermint_1904.webp.asset.json";
import xmasSmall from "@/assets/home-hero/xmas_peppermint_952.webp.asset.json";
import xmasPhone from "@/assets/home-hero/xmas_peppermint_phone.webp.asset.json";
import nyWide from "@/assets/home-hero/midnight_1904.webp.asset.json";
import nySmall from "@/assets/home-hero/midnight_952.webp.asset.json";
import nyPhone from "@/assets/home-hero/midnight_phone.webp.asset.json";

export type HeroSlide = {
  id: string;
  eyebrow: string;
  headline: [string, string];
  body: string;
  primary: { label: string; href: string };
  secondary?: { label: string; href: string };
  /** "light" = copy sits over dark imagery and must render in ivory. Defaults to "dark". */
  tone?: "light" | "dark";
  image: { wide: string; small: string; phone: string; alt: string };
};

export const homeHeroSlides: HeroSlide[] = [
  {
    id: "christmas",
    eyebrow: "Christmas at Party Planet",
    headline: ["Christmas,", "wrapped up."],
    body: "Santa suits, Grinch favorites and holiday balloons, ready for pickup in Brandon.",
    primary: { label: "Shop Christmas", href: "/shop/seasonal/christmas-seasonal" },
    secondary: { label: "Customize a bouquet", href: "/shop/balloons/bouquets" },
    tone: "light",
    image: {
      wide: xmasWide.url,
      small: xmasSmall.url,
      phone: xmasPhone.url,
      alt: "Gingerbread man in a Santa hat beside a silver tinsel Christmas tree, a candy cane and red, green and white balloons on striped gift boxes against a deep red backdrop",
    },
  },
  {
    id: "new-years",
    eyebrow: "New Year's Eve 2027",
    headline: ["Ring in", "the new year."],
    body: "Champagne balloons and sparkling table decor for your countdown party.",
    primary: { label: "Shop New Year's", href: "/shop/seasonal/new-years" },
    tone: "light",
    image: {
      wide: nyWide.url,
      small: nySmall.url,
      phone: nyPhone.url,
      alt: "Gold champagne glass and bottle balloons, a Happy New Year centerpiece and black and gold plates against midnight-blue curtains",
    },
  },
];
