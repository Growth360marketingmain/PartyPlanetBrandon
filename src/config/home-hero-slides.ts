/** Homepage banner carousel slides. Photos are real catalog products composed on studio sets; links must be existing routes. */
import xmasWide from "@/assets/home-hero/xmas_peppermint_1904.webp.asset.json";
import xmasSmall from "@/assets/home-hero/xmas_peppermint_952.webp.asset.json";
import xmasPhone from "@/assets/home-hero/xmas_peppermint_phone.webp.asset.json";
import nyWide from "@/assets/home-hero/ny_banner_1904.webp.asset.json";
import nySmall from "@/assets/home-hero/ny_banner_952.webp.asset.json";
import nyPhone from "@/assets/home-hero/ny_banner_phone.webp.asset.json";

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
    body: "Champagne balloons, cone hats and sparkling table decor for your countdown party.",
    primary: { label: "Shop New Year's", href: "/shop/seasonal/new-years" },
    image: {
      wide: nyWide.url,
      small: nySmall.url,
      phone: nyPhone.url,
      alt: "Champagne bottle balloon, Happy New Year cascade centerpiece and cone hat on a black and gold display",
    },
  },
];
