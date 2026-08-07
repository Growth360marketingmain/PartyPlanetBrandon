import type { SVGProps } from "react";

/**
 * Custom line icons that Lucide does not ship.
 * Same visual language as Lucide: 24x24 viewBox, currentColor stroke,
 * round caps/joins, no fills, no gradients.
 */
export type LineIconProps = SVGProps<SVGSVGElement> & { strokeWidth?: number };

const base = (props: LineIconProps) => ({
  xmlns: "http://www.w3.org/2000/svg",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  ...props,
  strokeWidth: props.strokeWidth ?? 1.8,
});

const balloonBody = "M12 2.5c3.2 0 5.6 2.7 5.6 6.1 0 3.4-2.4 6.3-5.6 6.9-3.2-.6-5.6-3.5-5.6-6.9C6.4 5.2 8.8 2.5 12 2.5Z";
const balloonTail = "M10.9 15.5 12 17.4l1.1-1.9M12 17.4c-.8 1.2.8 2.7 0 4.1";

/** Classic latex balloon */
export const LatexBalloonIcon = (p: LineIconProps) => (
  <svg {...base(p)}>
    <path d={balloonBody} />
    <path d={balloonTail} />
  </svg>
);

/** Foil / mylar balloon — faceted star-ish shape on a string */
export const FoilBalloonIcon = (p: LineIconProps) => (
  <svg {...base(p)}>
    <path d="M12 2.5 15 6l4.5.7-3.1 3.3.8 4.5L12 12.4 6.8 14.5l.8-4.5L4.5 6.7 9 6Z" />
    <path d="M12 12.4v4.4c-.8 1.2.8 2.7 0 4.2" />
  </svg>
);

/** Number balloon — balloon outline with a numeral inside */
export const NumberBalloonIcon = (p: LineIconProps) => (
  <svg {...base(p)}>
    <path d={balloonBody} />
    <path d={balloonTail} />
    <path d="M10.6 7.6 12 6.6v5.1" />
  </svg>
);

/** Letter balloon — balloon outline with an "A" inside */
export const LetterBalloonIcon = (p: LineIconProps) => (
  <svg {...base(p)}>
    <path d={balloonBody} />
    <path d={balloonTail} />
    <path d="M10.2 11.6 12 6.6l1.8 5M10.8 10.1h2.4" />
  </svg>
);

/** Balloon bouquet — three balloons on gathered strings */
export const BalloonBouquetIcon = (p: LineIconProps) => (
  <svg {...base(p)}>
    <ellipse cx="7.2" cy="6.6" rx="3.2" ry="3.9" />
    <ellipse cx="16.8" cy="6.6" rx="3.2" ry="3.9" />
    <ellipse cx="12" cy="11" rx="3.2" ry="3.9" />
    <path d="M7.6 10.5 12 18m9-7.5L12 18m0-3v3m-3 4h6" />
  </svg>
);

/** Balloon weight — weighted base with a rising string */
export const BalloonWeightIcon = (p: LineIconProps) => (
  <svg {...base(p)}>
    <path d="M12 3c-1.4 1.6.9 2.6 0 4.2S11 10 12 11.6" />
    <path d="M9.4 14.2h5.2l1.9 6.6H7.5Z" />
    <path d="M12 11.6v2.6" />
  </svg>
);

/** Balloon pump / inflator */
export const BalloonPumpIcon = (p: LineIconProps) => (
  <svg {...base(p)}>
    <path d="M12 2.5v4.2M9.6 5.2h4.8" />
    <rect x="8" y="6.7" width="8" height="4" rx="1.3" />
    <path d="M9.4 10.7v8.6a1.6 1.6 0 0 0 1.6 1.6h2a1.6 1.6 0 0 0 1.6-1.6v-8.6" />
    <path d="M16 12.6h3.4M19.4 12.6v5.6" />
  </svg>
);

/** Helium tank */
export const HeliumTankIcon = (p: LineIconProps) => (
  <svg {...base(p)}>
    <path d="M11 2.6h2v2.2h-2z" />
    <path d="M14.4 4.8h2.6" />
    <path d="M8 9.4a4 4 0 0 1 8 0v9.4a2.4 2.4 0 0 1-2.4 2.4h-3.2A2.4 2.4 0 0 1 8 18.8Z" />
    <path d="M8 13.6h8" />
  </svg>
);

/** Hi-Float treatment bottle */
export const HiFloatIcon = (p: LineIconProps) => (
  <svg {...base(p)}>
    <path d="M10.2 2.6h3.6v3l2.1 2.6a3 3 0 0 1 .7 1.9v9a2 2 0 0 1-2 2H9.4a2 2 0 0 1-2-2v-9a3 3 0 0 1 .7-1.9l2.1-2.6Z" />
    <path d="M7.6 13.8h8.8" />
  </svg>
);

/** Curling ribbon spool */
export const RibbonSpoolIcon = (p: LineIconProps) => (
  <svg {...base(p)}>
    <circle cx="12" cy="8.4" r="5.4" />
    <circle cx="12" cy="8.4" r="1.5" />
    <path d="M8.6 12.7 7 21.4l5-2.6 5 2.6-1.6-8.7" />
  </svg>
);

/** Balloon tassel garland */
export const TasselIcon = (p: LineIconProps) => (
  <svg {...base(p)}>
    <path d="M3 5.4h18" />
    <path d="M7 5.4v4.2a2 2 0 1 0 4 0V5.4" />
    <path d="M7 9.6 6.3 20M9 11.5 9 20m2-10.4.7 10.4" />
    <path d="M15 5.4v4.2a2 2 0 1 0 4 0V5.4" />
    <path d="M15 9.6 14.3 20m2.7-8.5V20m2-10.4.7 10.4" />
  </svg>
);

/** Piñata */
export const PinataIcon = (p: LineIconProps) => (
  <svg {...base(p)}>
    <path d="M12 2.4v3" />
    <path d="M6.6 5.4h10.8l-1.5 8.4a4 4 0 0 1-3.9 3.2h0a4 4 0 0 1-3.9-3.2Z" />
    <path d="M4.6 8.4 6.9 9.7M19.4 8.4 17.1 9.7" />
    <path d="M9.4 17v4.2M12 17v4.6m2.6-4.6v4.2" />
  </svg>
);

/** Party streamer */
export const StreamerIcon = (p: LineIconProps) => (
  <svg {...base(p)}>
    <path d="M3 4.6c3.5 0 3.5 3 7 3s3.5-3 7-3 3.5 3 4 3" />
    <path d="M5.2 7.4C4.4 12 4 16.6 4 21M11.4 7.5c.6 4.6.8 9 .6 13.5M18 7c1 4.5 1.6 9 1.7 14" />
  </svg>
);

/** Party hat */
export const PartyHatIcon = (p: LineIconProps) => (
  <svg {...base(p)}>
    <circle cx="12" cy="3.2" r="1.4" />
    <path d="M12 5.6 18.6 18H5.4Z" />
    <path d="M4.2 20.6c2.4-1.4 5-2 7.8-2s5.4.6 7.8 2" />
    <path d="M9.6 11.2h4.8" />
  </svg>
);

/** Tiara / crown */
export const TiaraIcon = (p: LineIconProps) => (
  <svg {...base(p)}>
    <path d="M3.4 17.6 4.8 8l4 4L12 5.6l3.2 6.4 4-4 1.4 9.6Z" />
    <path d="M4.6 20.6h14.8" />
  </svg>
);

/** Sash */
export const SashIcon = (p: LineIconProps) => (
  <svg {...base(p)}>
    <path d="M6.4 2.8 15 19.4M17.6 2.8 9.2 19.4" />
    <circle cx="12" cy="20.2" r="1.8" />
  </svg>
);

/** Tissue paper sheets */
export const TissuePaperIcon = (p: LineIconProps) => (
  <svg {...base(p)}>
    <path d="M4 6.6 9.6 3l5.6 3.6-5.6 3.6Z" />
    <path d="M8.8 12.4 14.4 8.8 20 12.4l-5.6 3.6Z" />
    <path d="M4 16.8 9.6 13.2l5.6 3.6L9.6 20.4Z" />
  </svg>
);

/** Wrapping paper roll */
export const WrappingPaperIcon = (p: LineIconProps) => (
  <svg {...base(p)}>
    <path d="M6.4 3.6h11.2a2.4 2.4 0 0 1 0 4.8H6.4Z" />
    <ellipse cx="6.4" cy="6" rx="2.4" ry="2.4" />
    <path d="M8 8.4v11.2a1.6 1.6 0 0 0 1.6 1.6h1.6a1.6 1.6 0 0 0 1.6-1.6V8.4" />
  </svg>
);

/** Paper shred */
export const PaperShredIcon = (p: LineIconProps) => (
  <svg {...base(p)}>
    <rect x="3.4" y="4" width="17.2" height="4.4" rx="1.4" />
    <path d="M6.6 11c.9 1.4.9 2.8 0 4.2s-.9 2.8 0 4.2" />
    <path d="M12 11c.9 1.4.9 2.8 0 4.2s-.9 2.8 0 4.2" />
    <path d="M17.4 11c.9 1.4.9 2.8 0 4.2s-.9 2.8 0 4.2" />
  </svg>
);

/** Puff ball / pom pom */
export const PuffBallIcon = (p: LineIconProps) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="5" />
    <path d="M12 2.6V7M12 17v4.4M2.6 12H7m10 0h4.4M5.3 5.3l3.1 3.1m7.2 7.2 3.1 3.1M18.7 5.3l-3.1 3.1m-7.2 7.2-3.1 3.1" />
  </svg>
);

/** Silly string can */
export const SillyStringIcon = (p: LineIconProps) => (
  <svg {...base(p)}>
    <rect x="7.6" y="7" width="7" height="14" rx="2" />
    <path d="M9.8 7V4.6h2.6V7" />
    <path d="M15.6 6.2c1.6.4 2.2 1.6 1.4 2.6s.2 2 1.8 2.2" />
  </svg>
);

/** Party beads necklace */
export const BeadsIcon = (p: LineIconProps) => (
  <svg {...base(p)}>
    <path d="M12 3.4c-4.4 0-7.6 3.4-7.6 8s3.4 9.2 7.6 9.2 7.6-4.6 7.6-9.2-3.2-8-7.6-8Z" strokeDasharray="1.6 2.4" />
  </svg>
);

/** Pin-back button */
export const PartyButtonIcon = (p: LineIconProps) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="8.4" />
    <circle cx="12" cy="12" r="4.6" />
  </svg>
);

/** Party curtain / fringe backdrop */
export const PartyCurtainIcon = (p: LineIconProps) => (
  <svg {...base(p)}>
    <path d="M3 4.4h18" />
    <path d="M6 4.4V20m3-15.6V20m3-15.6V20m3-15.6V20m3-15.6V20" />
  </svg>
);

/** Favor bag */
export const FavorBagIcon = (p: LineIconProps) => (
  <svg {...base(p)}>
    <path d="M6 8.4h12l-1 12.2H7Z" />
    <path d="M9.4 8.4V6.2a2.6 2.6 0 0 1 5.2 0v2.2" />
    <path d="M9 12.6h6" />
  </svg>
);

/** Costume wig */
export const WigIcon = (p: LineIconProps) => (
  <svg {...base(p)}>
    <path d="M5.4 18.6c-1-2.6-1.2-5-.4-7.2C6.2 7.4 8.8 5 12 5s5.8 2.4 7 6.4c.8 2.2.6 4.6-.4 7.2" />
    <path d="M8.6 18.6c-.8-2-.8-4.2 0-6.2 1.4.9 3.1 1.4 5 1.4M15.4 12.4c.8 2 .8 4.2 0 6.2" />
  </svg>
);

/** Costume mask on a stick */
export const CostumeMaskIcon = (p: LineIconProps) => (
  <svg {...base(p)}>
    <path d="M3.4 8.2C6 6.9 9 6.9 12 8.2c3-1.3 6-1.3 8.6 0 0 4.2-2.2 6.9-4.8 6.9-2 0-3.2-1.3-3.8-2.7-.6 1.4-1.8 2.7-3.8 2.7-2.6 0-4.8-2.7-4.8-6.9Z" />
    <path d="M12 12.4v8.4" />
  </svg>
);

/** Cowboy hat (western) */
export const CowboyHatIcon = (p: LineIconProps) => (
  <svg {...base(p)}>
    <path d="M7.6 14.2 8.4 6a2 2 0 0 1 2.6-1.7 3.6 3.6 0 0 0 2 0A2 2 0 0 1 15.6 6l.8 8.2" />
    <path d="M2.6 14.6c1.6 2.2 5 3.4 9.4 3.4s7.8-1.2 9.4-3.4c-1.6-.8-3.4-.4-5 .2-1.4.5-2.9.8-4.4.8s-3-.3-4.4-.8c-1.6-.6-3.4-1-5-.2Z" />
  </svg>
);

/** Fleur-de-lis (Mardi Gras) */
export const FleurDeLisIcon = (p: LineIconProps) => (
  <svg {...base(p)}>
    <path d="M12 2.6c-1.6 1.6-2 3.6-1.4 5.6.4 1.4.4 2.6-.6 3.4" />
    <path d="M12 2.6c1.6 1.6 2 3.6 1.4 5.6-.4 1.4-.4 2.6.6 3.4" />
    <path d="M12 8.2v13" />
    <path d="M10 11.6c-2.6-1.6-5-1-5.6 1.2-.5 1.9.9 3.4 3 3.4M14 11.6c2.6-1.6 5-1 5.6 1.2.5 1.9-.9 3.4-3 3.4" />
    <path d="M8.4 18.4h7.2" />
  </svg>
);

/** Table cover / catering */
export const TableCoverIcon = (p: LineIconProps) => (
  <svg {...base(p)}>
    <path d="M2.8 8.6h18.4l-2 4.2H4.8Z" />
    <path d="M2.8 8.6c2.6-2 5.8-3 9.2-3s6.6 1 9.2 3" />
    <path d="M6.6 12.8v7.6M17.4 12.8v7.6" />
  </svg>
);

/** Sports ball generic pieces */
export const FishingIcon = (p: LineIconProps) => (
  <svg {...base(p)}>
    <path d="M4.4 3.4 14 13" />
    <path d="M14 13c1.6-1.6 4-1.6 5.6 0-1.6 1.6-4 1.6-5.6 0Z" />
    <path d="M4.4 3.4v13a4 4 0 0 0 4 4h1.2" />
  </svg>
);
