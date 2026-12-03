/** "See it, shop it" homepage row: real catalog products, each with an optional short muted clip (CDN asset URL). Slugs must exist in the storefront. */
export type ProductVideo = {
  slug: string;
  name: string;
  price: number;
  image: string;
  /** Muted looping clip URL; when absent the card shows the product photo. */
  video?: string;
  poster?: string;
};

import v0 from "@/assets/product-videos/bouquet_sharp_view.mp4.asset.json";
import bouquetPoster from "@/assets/product-videos/bouquet_sharp_view.webp.asset.json";
import v1 from "@/assets/product-videos/truck_full_view.mp4.asset.json";
import truckPoster from "@/assets/product-videos/truck_full_view.webp.asset.json";
import v2 from "@/assets/product-videos/santa_suit_full_view.mp4.asset.json";
import santaPoster from "@/assets/product-videos/santa_suit_full_view.webp.asset.json";
import v3 from "@/assets/product-videos/champagne_full_view.mp4.asset.json";
import champagnePoster from "@/assets/product-videos/champagne_full_view.webp.asset.json";
import v4 from "@/assets/product-videos/milestone_full_view.mp4.asset.json";
import milestonePoster from "@/assets/product-videos/milestone_full_view.webp.asset.json";

const MEDIA = "https://backendpartyplanetbrandon.com/wp-content/uploads";

export const homeProductVideos: ProductVideo[] = [
  { slug: "1-standard-bouquet", name: "#1 Standard Bouquet", price: 16.99, image: `${MEDIA}/2026/07/Ballooon-Bouquets-1.png`, video: v0.url, poster: bouquetPoster.url },
  { slug: "47-christmas-truck-balloon", name: "47\" Christmas Truck Balloon", price: 9.99, image: `${MEDIA}/2026/11/25232-2.jpg`, video: v1.url, poster: truckPoster.url },
  { slug: "adult-costume-santa-suit", name: "Adult Santa Suit Costume", price: 49.99, image: `${MEDIA}/2026/08/7500_1.jpg`, video: v2.url, poster: santaPoster.url },
  { slug: "60-bubbly-champagne-bottle-airloonz-balloon", name: "Bubbly Champagne Bottle AirLoonz Balloon", price: 18.99, image: `${MEDIA}/2026/07/Mylar-Ba-1-16-.png`, video: v3.url, poster: champagnePoster.url },
  { slug: "5-milestone-bouquet", name: "#5 Milestone Bouquet", price: 59.99, image: `${MEDIA}/2026/07/Ballooon-Bouquets-1-18-.png`, video: v4.url, poster: milestonePoster.url },
];
