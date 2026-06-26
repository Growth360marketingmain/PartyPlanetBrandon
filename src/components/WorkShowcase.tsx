import { useEffect, useRef } from "react";
import { ArrowUpRight, Heart, Instagram, MessageCircle } from "lucide-react";

import arch from "@/assets/work/balloon-arch-pastel.jpg";
import bouquet from "@/assets/work/balloon-bouquet-gold.jpg";
import sage from "@/assets/work/balloon-wall-sage.jpg";
import rainbow from "@/assets/work/balloon-rainbow-kids.jpg";
import babyShower from "@/assets/work/balloon-baby-shower.jpg";
import blackGold from "@/assets/work/balloon-black-gold.jpg";

// ─── Constants ────────────────────────────────────────────────────────────────

const INSTAGRAM_HANDLE = "partyplanetbrandon";
const SCROLL_SPEED = 0.04; // px per ms
const PAUSE_ON_WHEEL_MS = 1800;
const PAUSE_ON_LEAVE_MS = 400;
const PAUSE_ON_HOVER_MS = 1_000_000; // effectively infinite
const PAUSE_AFTER_DRAG_MS = 1500;
const DRAG_DEADZONE_PX = 4;

// ─── Types ────────────────────────────────────────────────────────────────────

type InstagramPost = {
  src: string;
  caption: string;
  permalink: string;
  likes: number;
  comments: number;
};

// ─── Data ─────────────────────────────────────────────────────────────────────

const posts: InstagramPost[] = [
  { src: arch,       caption: "Pink & gold arch for Sofia's big day ✨",     permalink: "#", likes: 482, comments: 38 },
  { src: rainbow,    caption: "Rainbow garland install — kids loved it 🌈",  permalink: "#", likes: 311, comments: 24 },
  { src: blackGold,  caption: "Milestone 30 in black & gold 🖤",             permalink: "#", likes: 627, comments: 51 },
  { src: sage,       caption: "Sage + terracotta organic wall 🌿",           permalink: "#", likes: 394, comments: 29 },
  { src: babyShower, caption: "Soft pastel shower for baby Quinn 🍼",        permalink: "#", likes: 256, comments: 18 },
  { src: bouquet,    caption: "Helium bouquet delivered across the bay 🎈",  permalink: "#", likes: 198, comments: 12 },
  { src: arch,       caption: "Garden ceremony arch — peach + cream 🌸",     permalink: "#", likes: 412, comments: 33 },
  { src: blackGold,  caption: "Corporate launch backdrop ✨",                 permalink: "#", likes: 289, comments: 21 },
];

// Duplicate once for seamless infinite loop — stable reference, never recreated.
const loop: InstagramPost[] = [...posts, ...posts];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const formatCount = (n: number): string =>
  n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k` : String(n);

// ─── Hook: carousel scroll + drag ─────────────────────────────────────────────

/**
 * Encapsulates all scroll, auto-play, and drag logic for the marquee.
 * Returns event handlers to spread onto the scrollable element.
 */
function useCarouselScroll() {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const pauseUntilRef = useRef(0);
  const draggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartScrollRef = useRef(0);
  const movedRef = useRef(false);

  // Auto-scroll RAF loop
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const dt = now - last;
      last = now;

      if (now > pauseUntilRef.current && !draggingRef.current) {
        const half = el.scrollWidth / 2;
        let next = el.scrollLeft + dt * SCROLL_SPEED;
        if (next >= half) next -= half;
        el.scrollLeft = next;
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Scroll listener to keep position in the first copy for seamless looping
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    const onScroll = () => {
      const half = el.scrollWidth / 2;
      if (el.scrollLeft >= half) el.scrollLeft -= half;
      else if (el.scrollLeft < 0) el.scrollLeft += half;
    };

    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  const pause = (ms: number) => {
    pauseUntilRef.current = performance.now() + ms;
  };

  // Pointer/wheel event handlers
  const onWheel = () => pause(PAUSE_ON_WHEEL_MS);
  const onPointerEnter = () => pause(PAUSE_ON_HOVER_MS);
  const onPointerLeave = () => pause(PAUSE_ON_LEAVE_MS);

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
    if (Math.abs(dx) > DRAG_DEADZONE_PX) movedRef.current = true;
    el.scrollLeft = dragStartScrollRef.current - dx;
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    pause(PAUSE_AFTER_DRAG_MS);
    try { scrollerRef.current?.releasePointerCapture(e.pointerId); } catch {}
  };

  // Suppress click if the user actually dragged (prevents accidental link open)
  const onClickCapture = (e: React.MouseEvent) => {
    if (movedRef.current) {
      e.preventDefault();
      e.stopPropagation();
      movedRef.current = false;
    }
  };

  return {
    scrollerRef,
    handlers: {
      onWheel,
      onPointerEnter,
      onPointerLeave,
      onPointerDown,
      onPointerMove,
      onPointerUp: endDrag,
      onPointerCancel: endDrag,
      onClickCapture,
    },
  };
}

// ─── Sub-components ───────────────────────────────────────────────────────────

type PostCardProps = {
  post: InstagramPost;
  ariaHidden?: boolean;
};

function PostCard({ post, ariaHidden }: PostCardProps) {
  return (
    <li
      className="relative w-[260px] shrink-0 sm:w-[300px] md:w-[340px] lg:w-[360px]"
      aria-hidden={ariaHidden}
    >
      <a
        href={post.permalink}
        target="_blank"
        rel="noreferrer"
        draggable={false}
        className="group/card relative block overflow-hidden rounded-2xl bg-card
          shadow-[0_2px_8px_-4px_rgba(15,23,42,0.08),0_24px_48px_-28px_rgba(15,23,42,0.30)]
          ring-1 ring-foreground/[0.06]
          transition-all duration-500 ease-out
          hover:-translate-y-1
          hover:shadow-[0_4px_16px_-4px_rgba(15,23,42,0.12),0_36px_60px_-28px_rgba(15,23,42,0.40)]
          hover:ring-foreground/[0.12]"
      >
        {/* Image */}
        <div className="aspect-square w-full overflow-hidden bg-foreground/5">
          <img
            src={post.src}
            alt={post.caption}
            loading="lazy"
            draggable={false}
            className="h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover/card:scale-[1.05]"
          />
        </div>

        {/* Caption overlay — appears on hover */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-2/3
            bg-gradient-to-b from-black/60 via-black/10 to-transparent
            opacity-0 transition-opacity duration-300 group-hover/card:opacity-100"
        />
        <p className="pointer-events-none absolute inset-x-0 top-0 line-clamp-2
          px-4 pt-4 text-[13px] font-medium leading-snug text-white
          opacity-0 transition-opacity duration-300 group-hover/card:opacity-100">
          {post.caption}
        </p>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 px-4 py-3.5">
          <div className="flex items-center gap-1.5 text-foreground">
            <Instagram className="h-3.5 w-3.5 text-foreground/50" />
            <span className="text-[12px] font-semibold tracking-tight text-foreground/80">
              @{INSTAGRAM_HANDLE}
            </span>
          </div>
          <div className="flex items-center gap-3 text-[12px] font-medium tabular-nums text-foreground/50">
            <span className="inline-flex items-center gap-1">
              <Heart className="h-3 w-3" />
              {formatCount(post.likes)}
            </span>
            <span className="inline-flex items-center gap-1">
              <MessageCircle className="h-3 w-3" />
              {formatCount(post.comments)}
            </span>
          </div>
        </div>
      </a>
    </li>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function WorkShowcase() {
  const { scrollerRef, handlers } = useCarouselScroll();

  return (
    <section
      aria-labelledby="our-work-heading"
      className="relative overflow-hidden bg-background"
    >
      {/* ── Header ── */}
      <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 pt-20 md:pt-28">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">

          <div className="max-w-2xl">
            {/* Eyebrow */}
            <p className="flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.22em] text-foreground/45">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sage opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-sage" />
              </span>
              Live from the studio
            </p>

            {/* Heading */}
            <h2
              id="our-work-heading"
              className="mt-4 font-display font-light leading-[0.93] tracking-tight text-foreground"
              style={{ fontSize: "clamp(38px, 5.5vw, 68px)" }}
            >
              Our work,{" "}
              <em className="not-italic text-sage">in real time.</em>
            </h2>

            {/* Body */}
            <p className="mt-5 max-w-[420px] text-[15px] leading-relaxed text-foreground/60">
              Arches, garlands, and bouquets we're installing across Brandon
              and the Tampa Bay — straight from{" "}
              <a
                href={`https://www.instagram.com/${INSTAGRAM_HANDLE}/`}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-foreground underline underline-offset-4 decoration-foreground/25 hover:decoration-foreground transition-colors"
              >
                @{INSTAGRAM_HANDLE}
              </a>
              .
            </p>
          </div>

          {/* CTA */}
          <a
            href={`https://www.instagram.com/${INSTAGRAM_HANDLE}/`}
            target="_blank"
            rel="noreferrer"
            className="group inline-flex shrink-0 items-center gap-2 rounded-full
              bg-foreground px-5 py-3 text-[13px] font-semibold text-background
              transition-all duration-200
              hover:bg-sage hover:text-white
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2"
          >
            <Instagram className="h-4 w-4" />
            Follow @{INSTAGRAM_HANDLE}
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>

        </div>
      </div>

      {/* ── Carousel ── */}
      <div
        className="relative mt-12 md:mt-16 pb-20 md:pb-28"
        role="region"
        aria-label="Instagram feed carousel"
      >
        {/* Edge fade — left */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 sm:w-24
            bg-gradient-to-r from-background to-transparent"
        />
        {/* Edge fade — right */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 sm:w-24
            bg-gradient-to-l from-background to-transparent"
        />

        <div
          ref={scrollerRef}
          className="ig-scroller cursor-grab active:cursor-grabbing select-none overflow-x-auto"
          style={{ scrollbarWidth: "none", WebkitOverflowScrolling: "touch" } as React.CSSProperties}
          {...handlers}
        >
          <ul className="flex w-max items-stretch gap-5 px-4 sm:gap-6 sm:px-6 md:gap-7">
            {loop.map((post, i) => (
              <PostCard
                key={`${post.src}-${i}`}
                post={post}
                ariaHidden={i >= posts.length || undefined}
              />
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export default WorkShowcase;
