/** "See it, shop it" homepage row: real catalog products, each with an optional short muted clip (CDN asset URL). Slugs must exist in the storefront. */
export type ProductVideo = {
  slug: string;
  name: string;
  price: number;
  image: string;
  /** Muted looping clip URL; when absent the card shows the product photo. */
  video?: string;
};

const MEDIA = "https://backendpartyplanetbrandon.com/wp-content/uploads";

export const homeProductVideos: ProductVideo[] = [
  { slug: "1-standard-bouquet", name: "#1 Standard Bouquet", price: 16.99, image: `${MEDIA}/2026/07/Ballooon-Bouquets-1.png` },
  { slug: "47-christmas-truck-balloon", name: "47\" Christmas Truck Balloon", price: 9.99, image: `${MEDIA}/2026/11/25232-2.jpg` },
  { slug: "adult-costume-santa-suit", name: "Adult Santa Suit Costume", price: 49.99, image: `${MEDIA}/2026/08/7500_1.jpg` },
  { slug: "60-bubbly-champagne-bottle-airloonz-balloon", name: "Bubbly Champagne Bottle AirLoonz Balloon", price: 18.99, image: `${MEDIA}/2026/07/Mylar-Ba-1-16-.png` },
  { slug: "5-milestone-bouquet", name: "#5 Milestone Bouquet", price: 59.99, image: `${MEDIA}/2026/07/Ballooon-Bouquets-1-18-.png` },
];
