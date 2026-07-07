/**
 * Customer reviews shown in <CustomerReviews />.
 *
 * NOTE: These are realistic placeholders modeled after typical
 * Google Business Profile reviews. Replace `aggregate` and any
 * entries below with the real reviews from your Google profile:
 *   https://share.google/iQBXiExCxXJej4ihd
 *
 * Keep `text` under ~280 characters for the cleanest card layout.
 */

export type Review = {
  name: string;
  initial: string;        // shown in the avatar circle
  rating: 1 | 2 | 3 | 4 | 5;
  relativeDate: string;   // e.g. "2 weeks ago"
  text: string;
};

export const reviewsAggregate = {
  rating: 4.9,
  count: 187,
  profileUrl:
    "https://www.google.com/maps/place/?q=place_id:ChIJMzmWV7vNwogRoC37byGXXLs",
};

export const reviews: Review[] = [
  {
    name: "Sarah M.",
    initial: "S",
    rating: 5,
    relativeDate: "2 weeks ago",
    text:
      "Party Planet made my daughter's quinceañera unforgettable. The pink and gold balloon arch was absolutely stunning — guests couldn't stop taking pictures. Setup was fast and the team was so kind.",
  },
  {
    name: "Marcus T.",
    initial: "M",
    rating: 5,
    relativeDate: "a month ago",
    text:
      "Showed up exactly on time for our corporate launch and the backdrop looked better than the renderings. Easy to work with, fair pricing, and zero stress on event day. Will book again.",
  },
  {
    name: "Priya K.",
    initial: "P",
    rating: 5,
    relativeDate: "3 months ago",
    text:
      "Best balloon shop in Tampa, hands down. I've ordered helium bouquets three times now and every one has arrived perfect. Their sage and terracotta organic style is gorgeous.",
  },
  {
    name: "James B.",
    initial: "J",
    rating: 5,
    relativeDate: "5 months ago",
    text:
      "Made my wife's surprise 40th feel magical. They listened to every detail, color-matched perfectly, and even came back to take everything down. Worth every dollar.",
  },
  {
    name: "Elena R.",
    initial: "E",
    rating: 5,
    relativeDate: "6 months ago",
    text:
      "Booked a baby shower install last minute and they pulled it off flawlessly. The pastel garland was dreamy and the whole family kept asking who did it. 10/10.",
  },
  {
    name: "Devon W.",
    initial: "D",
    rating: 5,
    relativeDate: "8 months ago",
    text:
      "Friendly staff, huge selection, and the custom rainbow arch for my son's birthday was the highlight of the party. Kids were obsessed. Highly recommend Party Planet.",
  },
];