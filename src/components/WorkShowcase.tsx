import { useEffect, useRef } from "react";
import { ArrowUpRight, Heart, Instagram, MessageCircle } from "lucide-react";

// Responsive next-gen variants (AVIF/WebP/JPEG) via vite-imagetools.
// Carousel cards are 260–360px wide, so we generate 320/480/720 for 1x/2x screens.
const PIC_QUERY = "?w=320;480;720&format=avif;webp;jpg&as=picture";
import arch from "@/assets/work/balloon-arch-pastel.jpg?w=320;480;720&format=avif;webp;jpg&as=picture";
import bouquet from "@/assets/work/balloon-bouquet-gold.jpg?w=320;480;720&format=avif;webp;jpg&as=picture";
import sage from "@/assets/work/balloon-wall-sage.jpg?w=320;480;720&format=avif;webp;jpg&as=picture";
import rainbow from "@/assets/work/balloon-rainbow-kids.jpg?w=320;480;720&format=avif;webp;jpg&as=picture";
import babyShower from "@/assets/work/balloon-baby-shower.jpg?w=320;480;720&format=avif;webp;jpg&as=picture";
import blackGold from "@/assets/work/balloon-black-gold.jpg?w=320;480;720&format=avif;webp;jpg&as=picture";
import { Picture, type PictureSource } from "@/components/ui/Picture";

/**
 * "Our Work" — editorial header + an always-on, continuously scrolling
 * carousel of Instagram posts. The `posts` array below is the single
 * source of truth — swap it for a live Instagram Graph API feed later
 * without touching the layout.
 */

type InstagramPost = {
  src: PictureSource;
  caption: string;
  permalink: string;
  likes: number;
  comments: number;
};

const INSTAGRAM_HANDLE = "partyplanetbrandon";
const INSTAGRAM_URL = "https://www.instagram.com/partyplanetbrandon/?hl=en";

const posts: InstagramPost[] = [
  { src: arch,       caption: "Pink & gold arch for Sofia's big day ✨",          permalink: "#", likes: 482, comments: 38 },
  { src: rainbow,    caption: "Rainbow garland install — kids loved it 🌈",       permalink: "#", likes: 311, comments: 24 },
  { src: blackGold,  caption: "Milestone 30 in black & gold 🖤",                  permalink: "#", likes: 627, comments: 51 },
  { src: sage,       caption: "Sage + terracotta organic wall 🌿",                permalink: "#", likes: 394, comments: 29 },
  { src: babyShower, caption: "Soft pastel shower for baby Quinn 🍼",             permalink: "#", likes: 256, comments: 18 },
  { src: bouquet,    caption: "Helium bouquet delivered across the bay 🎈",       permalink: "#", likes: 198, comments: 12 },
  { src: arch,       caption: "Garden ceremony arch — peach + cream 🌸",          permalink: "#", likes: 412, comments: 33 },
  { src: blackGold,  caption: "Corporate launch backdrop ✨",                      permalink: "#", likes: 289, comments: 21 },
];

/** Duplicate the array so the marquee loops seamlessly. */
const loop = [...posts, ...posts];

const formatCount = (n: number) =>
  n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k` : `${n}`;

export function WorkShowcase() {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const pauseUntilRef = useRef<number>(0);
  const draggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartScrollRef = useRef(0);
  const movedRef = useRef(false);

  // Auto-scroll loop with seamless wrap-around. Pauses while the user
  // touches/drags/hovers/wheels, then resumes after a short idle window.
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    if (typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const SPEED = 0.04; // px per ms — slow, smooth continuous drift
    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      if (now > pauseUntilRef.current && !draggingRef.current) {
        const half = el.scrollWidth / 2;
        let next = el.scrollLeft + dt * SPEED;
        if (next >= half) next -= half;
        el.scrollLeft = next;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const pause = (ms = 1800) => {
      pauseUntilRef.current = performance.now() + ms;
    };

    // Keep the scroll position within the first copy so the loop is seamless.
    const onScroll = () => {
      const half = el.scrollWidth / 2;
      if (el.scrollLeft >= half) el.scrollLeft -= half;
      else if (el.scrollLeft < 0) el.scrollLeft += half;
    };

    const onWheel = () => pause(1800);
    const onPointerEnter = () => pause(1_000_000); // effectively pause while hovered
    const onPointerLeave = () => pause(400);

    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("wheel", onWheel, { passive: true });
    el.addEventListener("pointerenter", onPointerEnter);
    el.addEventListener("pointerleave", onPointerLeave);

    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("pointerenter", onPointerEnter);
      el.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  // Mouse drag-to-scroll (desktop). Touch already scrolls natively via
  // overflow-x: auto + -webkit-overflow-scrolling: touch.
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = scrollerRef.current;
    if (!el) return;
    draggingRef.current = true;
    movedRef.current = false;
    dragStartXRef.current = e.clientX;
    dragStartScrollRef.current = el.scrollLeft;
    el.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const el = scrollerRef.current;
    if (!el) return;
    const dx = e.clientX - dragStartXRef.current;
    if (Math.abs(dx) > 4) movedRef.current = true;
    el.scrollLeft = dragStartScrollRef.current - dx;
  };
  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    pauseUntilRef.current = performance.now() + 1500;
    try { scrollerRef.current?.releasePointerCapture(e.pointerId); } catch {}
  };
  // Suppress click after a real drag so cards don't open mid-swipe.
  const onClickCapture = (e: React.MouseEvent) => {
    if (movedRef.current) {
      e.preventDefault();
      e.stopPropagation();
      movedRef.current = false;
    }
  };

  return (
    <section
      aria-labelledby="our-work-heading"
      className="relative overflow-hidden bg-background"
    >
      {/* Header */}
      <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 pt-20 md:pt-28">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.25em] text-foreground/70">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sage opacity-70" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-sage" />
              </span>
              Live from the studio
            </p>
            <h2
              id="our-work-heading"
              className="mt-4 font-display font-light leading-[0.95] tracking-tight text-foreground"
              style={{ fontSize: "clamp(40px, 6vw, 72px)" }}
            >
              Our work, <span className="italic text-sage">in real time.</span>
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-foreground/65">
              A continuous feed of the arches, garlands, and bouquets we're
              installing across Brandon and the Tampa bay — straight from
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noreferrer"
                className="ml-1 font-semibold text-foreground underline-offset-4 hover:underline"
              >
                @{INSTAGRAM_HANDLE}
              </a>
              .
            </p>
          </div>

          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noreferrer"
            className="group inline-flex shrink-0 items-center gap-2 rounded-full bg-foreground px-5 py-3 text-[13px] font-semibold text-background transition-colors hover:bg-sage hover:text-sage-foreground"
          >
            <Instagram className="h-4 w-4" />
            Follow @{INSTAGRAM_HANDLE}
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>
      </div>

      {/* Carousel */}
      <div
        className="relative mt-12 md:mt-16 pb-20 md:pb-28"
        role="region"
        aria-label="Instagram feed carousel"
      >
        <div
          ref={scrollerRef}
          className="ig-scroller cursor-grab active:cursor-grabbing select-none"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onClickCapture={onClickCapture}
        >
          <ul className="flex w-max items-stretch gap-5 px-4 sm:gap-6 sm:px-6 md:gap-7">
            {loop.map((post, i) => {
              const isClone = i >= posts.length;
              return (
              <li
                key={`${post.src.img.src}-${i}`}
                className="relative w-[260px] shrink-0 sm:w-[300px] md:w-[340px] lg:w-[360px]"
                aria-hidden={isClone ? true : undefined}
                {...(isClone ? { inert: "" as unknown as undefined } : {})}
              >
                <a
                  href={post.permalink}
                  target="_blank"
                  rel="noreferrer"
                  draggable={false}
                  tabIndex={isClone ? -1 : undefined}
                  className="group/card relative block overflow-hidden rounded-[20px] bg-card shadow-[0_2px_8px_-4px_rgba(15,23,42,0.08),0_24px_48px_-28px_rgba(15,23,42,0.35)] ring-1 ring-foreground/[0.06] transition-all duration-500 ease-out hover:-translate-y-1 hover:shadow-[0_4px_12px_-4px_rgba(15,23,42,0.1),0_36px_60px_-28px_rgba(15,23,42,0.45)] hover:ring-foreground/[0.12]"
                >
                  <div className="aspect-square w-full overflow-hidden bg-foreground/5">
                    <Picture
                      source={post.src}
                      alt={post.caption}
                      sizes="(min-width: 1024px) 360px, (min-width: 640px) 300px, 260px"
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      pictureClassName="block h-full w-full"
                      className="h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover/card:scale-[1.06]"
                    />
                  </div>

                  {/* Post-style footer */}
                  <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                    <div className="flex items-center gap-2 text-foreground">
                      <Instagram className="h-4 w-4 text-foreground/70" />
                      <span className="text-[12px] font-semibold tracking-tight">
                        @{INSTAGRAM_HANDLE}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-[12px] font-medium tabular-nums text-foreground/65">
                      <span className="inline-flex items-center gap-1">
                        <Heart className="h-3.5 w-3.5" />
                        {formatCount(post.likes)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MessageCircle className="h-3.5 w-3.5" />
                        {formatCount(post.comments)}
                      </span>
                    </div>
                  </div>

                  {/* Caption overlay on hover */}
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 top-0 h-2/3 bg-gradient-to-b from-black/65 via-black/15 to-transparent opacity-0 transition-opacity duration-300 group-hover/card:opacity-100"
                  />
                  <p className="pointer-events-none absolute inset-x-0 top-0 line-clamp-2 px-4 pt-4 text-[13px] font-medium leading-snug text-background opacity-0 transition-opacity duration-300 group-hover/card:opacity-100">
                    {post.caption}
                  </p>
                </a>
              </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

export default WorkShowcase;