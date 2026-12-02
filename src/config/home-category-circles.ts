/** Homepage circle category strip (under the menu). Real catalog photos; links must be existing /shop paths. */
const MEDIA = "https://backendpartyplanetbrandon.com/wp-content/uploads";

export type CategoryCircle = { label: string; href: string; image: string };

export const homeCategoryCircles: CategoryCircle[] = [
  { label: "Bouquets", href: "/shop/balloons/bouquets", image: `${MEDIA}/2026/07/Ballooon-Bouquets-1.png` },
  { label: "New Year's", href: "/shop/seasonal/new-years", image: `${MEDIA}/2026/07/Mylar-Ba-1-16-.png` },
  { label: "Christmas", href: "/shop/seasonal/christmas-seasonal", image: `${MEDIA}/2026/07/eyJ3Ijo2MDAsImgiOjYwMCwic2NvcGUiOiJhcHAifQ_720x_a134be5c-bf8c-42ac-b399-9ac5c8fe9e29.jpg` },
  { label: "Number Balloons", href: "/shop/balloons/mylar/number-balloons", image: `${MEDIA}/2026/07/ChatGPT-Image-May-11-2026-04_17_42-PM.jpg` },
  { label: "Latex Balloons", href: "/shop/balloons/latex", image: `${MEDIA}/2026/07/53012_new_2-2-9.jpg` },
  { label: "Birthdays", href: "/shop/birthdays", image: `${MEDIA}/2026/07/Screenshot-2026-06-29-at-4-48-59-PM.jpg` },
  { label: "Costumes", href: "/shop/costumes", image: `${MEDIA}/2026/10/31491-3-scaled.jpg` },
  { label: "Wigs", href: "/shop/costumes/accessories/wigs", image: `${MEDIA}/2026/10/31557.jpg` },
  { label: "Baby Shower", href: "/shop/themes-occasions/baby-shower", image: `${MEDIA}/2026/07/24091_1-2-2-2.jpg` },
  { label: "Graduation", href: "/shop/themes-occasions/graduation", image: `${MEDIA}/2026/07/26182_CongratsConfetti1200x1200-1.jpg` },
  { label: "Party Favors", href: "/shop/party-supplies/party-favors", image: `${MEDIA}/2026/10/971022-jpg.webp` },
  { label: "Balloon Weights", href: "/shop/balloons/balloon-accessories", image: `${MEDIA}/2026/10/imgi_289_Weight_-_Gold-scaled.jpg` },
];
