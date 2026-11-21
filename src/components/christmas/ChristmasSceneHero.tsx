import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import wide1920 from "@/assets/christmas-scene/christmas_balloon_wonderland_1920.webp.asset.json";
import wide960 from "@/assets/christmas-scene/christmas_balloon_wonderland_960.webp.asset.json";
import { CHRISTMAS_SHOP_HREF } from "@/config/christmas-scene";

export const CHRISTMAS_SCENE_POSTERS = {
  wide: wide1920.url,
  wideSmall: wide960.url,
};

/**
 * Christmas shop still image shown whole (never cropped) at its native 12:5
 * shape on every screen; headline and button sit below as live HTML so they
 * never cover anything in the picture.
 */
const ChristmasSceneHero = () => (
  <div className="relative flex h-full flex-col overflow-hidden rounded-[24px] bg-xm-red-deep ring-1 ring-black/10 shadow-[0_18px_40px_-18px_hsl(var(--xm-red-deep)/0.55)]">
    <div className="relative aspect-[12/5] w-full shrink-0">
      <img
        src={wide1920.url}
        srcSet={`${wide960.url} 960w, ${wide1920.url} 1920w`}
        sizes="(min-width: 1280px) 960px, 100vw"
        width={1920}
        height={800}
        alt="Party Planet Christmas shop with a Santa suit, Grinch balloon, reindeer and elf balloons, holiday plates, napkins, cups, treat bags and Santa hats"
        loading="eager"
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 h-full w-full object-contain"
      />
    </div>

    <div className="flex flex-1 flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7 md:px-8">
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-[0.36em] text-xm-gold sm:text-[11px]">
          Party Planet Brandon
        </p>
        <h2 className="mt-1.5 font-display text-[clamp(24px,6vw,30px)] font-semibold leading-[1.05] tracking-tight text-xm-cream md:text-[clamp(26px,2.4vw,32px)]">
          Step Inside the Christmas Shop
        </h2>
        <p className="mt-1.5 max-w-[46ch] text-[14px] leading-relaxed text-xm-cream/80">
          Santa suits, Grinch favorites, festive balloons and holiday magic.
        </p>
      </div>
      <Link
        to={CHRISTMAS_SHOP_HREF}
        className="btn-base inline-flex h-12 shrink-0 items-center gap-2 self-start rounded-full bg-xm-gold px-6 text-[15px] font-semibold text-xm-red-deep shadow-[0_10px_24px_-12px_hsl(var(--xm-gold)/0.8)] hover:-translate-y-px hover:bg-xm-gold/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-xm-cream focus-visible:ring-offset-2 focus-visible:ring-offset-xm-red-deep sm:self-center"
      >
        Shop Christmas
        <ArrowRight className="h-4 w-4" aria-hidden />
      </Link>
    </div>
  </div>
);

export default ChristmasSceneHero;
