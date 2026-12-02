/** Homepage circle category strip (under the menu). Matching studio photos on CDN; links must be existing /shop paths. */
import bouquets from "@/assets/category-circles/bouquets_circle.webp.asset.json";
import newyears from "@/assets/category-circles/newyears_circle.webp.asset.json";
import christmas from "@/assets/category-circles/christmas_circle.webp.asset.json";
import numbers from "@/assets/category-circles/numbers_circle.webp.asset.json";
import latex from "@/assets/category-circles/latex_circle.webp.asset.json";
import birthdays from "@/assets/category-circles/birthdays_circle.webp.asset.json";
import costumes from "@/assets/category-circles/costumes_circle.webp.asset.json";
import wigs from "@/assets/category-circles/wigs_circle.webp.asset.json";
import babyshower from "@/assets/category-circles/babyshower_circle.webp.asset.json";
import graduation from "@/assets/category-circles/graduation_circle.webp.asset.json";
import favors from "@/assets/category-circles/favors_circle.webp.asset.json";
import weights from "@/assets/category-circles/weights_circle.webp.asset.json";

export type CategoryCircle = { label: string; href: string; image: string };

export const homeCategoryCircles: CategoryCircle[] = [
  { label: "Bouquets", href: "/shop/balloons/bouquets", image: bouquets.url },
  { label: "New Year's", href: "/shop/seasonal/new-years", image: newyears.url },
  { label: "Christmas", href: "/shop/seasonal/christmas-seasonal", image: christmas.url },
  { label: "Number Balloons", href: "/shop/balloons/mylar/number-balloons", image: numbers.url },
  { label: "Latex Balloons", href: "/shop/balloons/latex", image: latex.url },
  { label: "Birthdays", href: "/shop/birthdays", image: birthdays.url },
  { label: "Costumes", href: "/shop/costumes", image: costumes.url },
  { label: "Wigs", href: "/shop/costumes/accessories/wigs", image: wigs.url },
  { label: "Baby Shower", href: "/shop/themes-occasions/baby-shower", image: babyshower.url },
  { label: "Graduation", href: "/shop/themes-occasions/graduation", image: graduation.url },
  { label: "Party Favors", href: "/shop/party-supplies/party-favors", image: favors.url },
  { label: "Balloon Weights", href: "/shop/balloons/balloon-accessories", image: weights.url },
];
