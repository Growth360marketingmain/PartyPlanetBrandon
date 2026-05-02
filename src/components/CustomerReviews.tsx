import { useEffect, useRef } from "react";
import { ArrowUpRight, Star } from "lucide-react";

import { reviews, reviewsAggregate } from "@/data/reviews";

/**
 * Customer Reviews — credibility section under "Our Work".
 * Editorial header on the left, aggregate-rating badge on the right,
 * then a row of review cards. The card row scrolls horizontally on
 * tablet/mobile with the same touch + drag pattern used by WorkShowcase.
 */

/** Inline Google "G" mark in brand colors, for trust signal. */
const GoogleG = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 48 48" aria-hidden className={className}>
    <path
      fill="#EA4335"
      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
    />
    <path
      fill="#4285F4"
      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
    />
    <path
      fill="#FBBC05"
      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
    />
    <path
      fill="#34A853"
      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
    />
  </svg>
);

const StarsRow = ({ value }: { value: number }) => (
  <div className="flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
    {Array.from({ length: 5 }).map((_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${i < Math.round(value) ? "fill-amber-400 text-amber-400" : "fill-foreground/10 text-foreground/20"}`}
        strokeWidth={1.5}
      />
    ))}
  </div>
);

export function CustomerReviews() {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const startXRef = useRef(0);
  const startScrollRef = useRef(0);
  const movedRef = useRef(false);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = scrollerRef.current;
    if (!el) return;
    draggingRef.current = true;
    movedRef.current = false;
    startXRef.current = e.clientX;
    startScrollRef.current = el.scrollLeft;
    el.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const el = scrollerRef.current;
    if (!el) return;
    const dx = e.clientX - startXRef.current;
    if (Math.abs(dx) > 4) movedRef.current = true;
    el.scrollLeft = startScrollRef.current - dx;
  };
  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    try { scrollerRef.current?.releasePointerCapture(e.pointerId); } catch {}
  };
  const onClickCapture = (e: React.MouseEvent) => {
    if (movedRef.current) {
      e.preventDefault();
      e.stopPropagation();
      movedRef.current = false;
    }
  };

  // Lightly animate cards in on mount via CSS (no JS).
  useEffect(() => {}, []);

  return (
    <section
      aria-labelledby="reviews-heading"
      className="relative overflow-hidden bg-background"
    >
      <div className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 md:pt-24 lg:px-8">
        {/* Header band */}
        <div className="grid items-end gap-8 md:grid-cols-12">
          <div className="md:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-foreground/10 bg-card/60 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-foreground/60">
              <GoogleG className="h-3.5 w-3.5" />
              Verified Google reviews
            </div>
            <h2
              id="reviews-heading"
              className="mt-4 font-display text-[clamp(2rem,5vw,3.25rem)] font-medium leading-[1.05] tracking-tight text-foreground"
            >
              Loved by Tampa Bay,
              <br />
              one celebration at a time.
            </h2>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-foreground/65">
              Real reviews from real customers. We obsess over every balloon,
              backdrop and bouquet so your moment looks exactly the way you imagined it.
            </p>
          </div>

          {/* Aggregate rating card */}
          <div className="md:col-span-5">
            <a
              href={reviewsAggregate.profileUrl}
              target="_blank"
              rel="noreferrer"
              className="group flex items-center justify-between gap-5 rounded-2xl border border-foreground/10 bg-card p-5 shadow-[0_2px_8px_-4px_rgba(15,23,42,0.06),0_24px_48px_-28px_rgba(15,23,42,0.25)] transition-all duration-300 hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-[0_4px_12px_-4px_rgba(15,23,42,0.1),0_36px_60px_-28px_rgba(15,23,42,0.35)]"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-background ring-1 ring-foreground/10">
                  <GoogleG className="h-6 w-6" />
                </div>
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-display text-3xl font-medium leading-none text-foreground">
                      {reviewsAggregate.rating.toFixed(1)}
                    </span>
                    <StarsRow value={reviewsAggregate.rating} />
                  </div>
                  <p className="mt-1 text-[12px] font-medium text-foreground/60">
                    Based on {reviewsAggregate.count}+ Google reviews
                  </p>
                </div>
              </div>
              <ArrowUpRight className="h-5 w-5 shrink-0 text-foreground/40 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
            </a>
          </div>
        </div>
      </div>

      {/* Review cards — horizontal scroll on small screens, grid on lg+ */}
      <div className="mx-auto mt-12 max-w-7xl md:mt-14">
        <div
          ref={scrollerRef}
          className="reviews-scroller cursor-grab active:cursor-grabbing select-none lg:cursor-auto"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onClickCapture={onClickCapture}
        >
          <ul className="flex w-max items-stretch gap-5 px-4 sm:gap-6 sm:px-6 lg:grid lg:w-full lg:grid-cols-3 lg:gap-6 lg:px-8">
            {reviews.slice(0, 3).map((r, i) => (
              <li
                key={`${r.name}-${i}`}
                className="flex w-[300px] shrink-0 sm:w-[340px] lg:w-auto"
              >
                <article className="flex h-full w-full flex-col justify-between rounded-2xl border border-foreground/[0.07] bg-card p-6 shadow-[0_2px_8px_-4px_rgba(15,23,42,0.06),0_20px_40px_-28px_rgba(15,23,42,0.25)] transition-all duration-500 ease-out hover:-translate-y-1 hover:border-foreground/15 hover:shadow-[0_4px_12px_-4px_rgba(15,23,42,0.1),0_30px_56px_-28px_rgba(15,23,42,0.35)]">
                  <div>
                    <div className="flex items-center justify-between">
                      <StarsRow value={r.rating} />
                      <GoogleG className="h-4 w-4 opacity-80" />
                    </div>
                    <p className="mt-4 font-display text-[17px] leading-[1.55] text-foreground">
                      “{r.text}”
                    </p>
                  </div>
                  <div className="mt-6 flex items-center gap-3 border-t border-foreground/10 pt-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-foreground/[0.06] text-[14px] font-semibold text-foreground/80">
                      {r.initial}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold tracking-tight text-foreground">
                        {r.name}
                      </p>
                      <p className="text-[12px] text-foreground/55">{r.relativeDate}</p>
                    </div>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </div>

        {/* CTA */}
        <div className="mx-auto mt-10 flex max-w-7xl justify-center px-4 pb-20 sm:px-6 md:pb-24 lg:px-8">
          <a
            href={reviewsAggregate.profileUrl}
            target="_blank"
            rel="noreferrer"
            className="group inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-[13px] font-semibold tracking-tight text-background transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-18px_rgba(15,23,42,0.5)]"
          >
            Read all reviews on Google
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
        </div>
      </div>
    </section>
  );
}

export default CustomerReviews;