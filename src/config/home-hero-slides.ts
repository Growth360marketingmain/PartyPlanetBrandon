/** Homepage banner carousel slides. Photos are real catalog products composed on studio sets; links must be existing routes. */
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
    id: "new-years",
    eyebrow: "New Year's Eve 2027",
    headline: ["Ring in", "the new year."],
    body: "Balloons, party hats, noisemakers and sparkling decor. Get your countdown celebration ready.",
    primary: { label: "Shop New Year's", href: "/shop/seasonal/new-years" },
    secondary: { label: "Customize a bouquet", href: "/shop/balloons/bouquets" },
    tone: "light",
    image: {
      wide: nyWide.url,
      small: nySmall.url,
      phone: nyPhone.url,
      alt: "Gold champagne glass and bottle balloons, a Happy New Year centerpiece and black and gold plates against midnight-blue curtains",
    },
  },
];
