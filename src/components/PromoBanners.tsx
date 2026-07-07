import { Sparkles, Truck, Clock } from "lucide-react";
import balloonGuyAsset from "@/assets/balloon-guy.webp.asset.json";
import balloonDeliveryGuyAsset from "@/assets/balloon-delivery-guy.webp.asset.json";

/**
 * Two editorial promo cards — distinct personalities, no CTAs.
 * Card 01: Balloon Atelier (sage, serif, floating balloon motifs)
 * Card 02: Express Delivery (dusty blue, motion lines, dashed route)
 */
const PromoBanners = () => {
  return (
    <section aria-label="Promotions" className="w-full bg-background">
      <div className="mx-auto w-full max-w-[1450px] px-4 sm:px-6 lg:px-8 xl:px-12 py-8 sm:py-12 lg:py-16">
        <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 md:gap-6">
          {/* ============================================ */}
          {/* CARD 01 — BALLOON ATELIER                     */}
          {/* ============================================ */}
          <article
            className="group relative overflow-hidden rounded-[24px] sm:rounded-[28px] bg-sage text-sage-foreground min-h-[260px] sm:min-h-[340px] md:min-h-[400px] shadow-card ring-1 ring-foreground/5 transition-all duration-500 hover:shadow-card-hover hover:-translate-y-0.5"
          >
            {/* Layered atmosphere */}
            <div className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(120%_90%_at_-10%_-10%,rgba(255,255,255,0.45),transparent_55%)]" />
            <div className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(80%_60%_at_110%_110%,rgba(0,0,0,0.18),transparent_60%)]" />

            {/* Floating decorative mini-balloons (SVG) */}
            <svg aria-hidden className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-90" viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice">
              <defs>
                <radialGradient id="promo-bal-r" cx="0.35" cy="0.35"><stop offset="0%" stopColor="rgba(255,255,255,0.55)" /><stop offset="100%" stopColor="rgba(255,255,255,0)" /></radialGradient>
              </defs>
              {/* dotted constellation */}
              <g fill="rgba(255,255,255,0.35)">
                <circle cx="60" cy="50" r="1.4" /><circle cx="90" cy="80" r="1" /><circle cx="120" cy="40" r="1.6" />
                <circle cx="180" cy="70" r="1" /><circle cx="220" cy="30" r="1.3" /><circle cx="40" cy="180" r="1.2" />
                <circle cx="80" cy="220" r="1" /><circle cx="30" cy="280" r="1.4" />
              </g>
              {/* mini balloons drifting */}
              <g opacity="0.55" className="[&_ellipse]:drop-shadow-[0_2px_4px_rgba(0,0,0,0.15)]">
                <g transform="translate(70,110)">
                  <ellipse cx="0" cy="0" rx="14" ry="17" fill="rgba(255,255,255,0.9)" />
                  <ellipse cx="-3" cy="-5" rx="3" ry="5" fill="url(#promo-bal-r)" />
                  <path d="M0 17 L-1.5 21 L1.5 21 Z" fill="rgba(255,255,255,0.9)" />
                  <path d="M0 21 C-2 30, 2 38, 0 50" stroke="rgba(255,255,255,0.5)" strokeWidth="0.7" fill="none" />
                </g>
                <g transform="translate(140,160)">
                  <ellipse cx="0" cy="0" rx="10" ry="12" fill="rgba(255,255,255,0.7)" />
                  <path d="M0 12 L-1 15 L1 15 Z" fill="rgba(255,255,255,0.7)" />
                  <path d="M0 15 C-1 22, 1 28, 0 38" stroke="rgba(255,255,255,0.4)" strokeWidth="0.6" fill="none" />
                </g>
                <g transform="translate(40,260)">
                  <ellipse cx="0" cy="0" rx="8" ry="10" fill="rgba(255,255,255,0.55)" />
                  <path d="M0 10 L-1 13 L1 13 Z" fill="rgba(255,255,255,0.55)" />
                </g>
              </g>
            </svg>

            {/* Editorial numeral */}
            <span
              aria-hidden
              className="pointer-events-none absolute top-4 right-5 sm:top-6 sm:right-7 z-[1] font-display text-[88px] sm:text-[112px] md:text-[140px] leading-none text-sage-foreground/15 select-none"
              style={{ fontWeight: 600, letterSpacing: "-0.04em" }}
            >
              01
            </span>

            {/* Content */}
            <div className="relative z-10 flex h-full flex-col justify-between gap-5 p-6 sm:p-8 md:p-10 pr-[46%] sm:pr-[48%] md:pr-[50%]">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-foreground/15 backdrop-blur-sm px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-sage-foreground">
                  <Sparkles className="h-3 w-3" /> The Atelier
                </span>
                <h3 className="mt-4 font-display text-[26px] sm:text-[34px] md:text-[40px] lg:text-[46px] font-semibold leading-[1.05] tracking-tight [text-wrap:balance]">
                  Balloon arches, <em className="not-italic text-sage-foreground/90 italic">designed</em> for your moment.
                </h3>
                <p className="mt-3 max-w-[26ch] text-[13px] sm:text-[14px] leading-relaxed text-sage-foreground/85">
                  Hand-built bouquets and sculptural arches, made fresh in our Tampa studio.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-sage-foreground/40" aria-hidden />
                <span className="font-display text-[13px] sm:text-[14px] italic text-sage-foreground/85">
                  Single arches from <span className="font-semibold not-italic">$60</span>
                </span>
              </div>
            </div>

            {/* Soft floor glow */}
            <div aria-hidden className="pointer-events-none absolute bottom-2 right-[6%] z-0 h-7 w-[40%] rounded-[50%] bg-foreground/25 blur-2xl" />

            {/* Balloon guy character */}
            <img
              src={balloonGuyAsset.url}
              alt="Balloon specialist holding colorful balloons"
              className="pointer-events-none absolute bottom-2 right-3 sm:right-5 z-[2] h-auto max-h-[88%] w-auto max-w-[42%] object-contain object-bottom drop-shadow-lg"
              loading="lazy"
            />

            <Sparkles
              aria-hidden
              strokeWidth={1}
              className="pointer-events-none absolute -right-6 -bottom-6 z-0 h-[80%] w-[80%] text-sage-foreground/15 transition-transform duration-700 ease-out group-hover:rotate-6"
            />
          </article>

          {/* ============================================ */}
          {/* CARD 02 — EXPRESS DELIVERY                    */}
          {/* ============================================ */}
          <article
            className="group relative overflow-hidden rounded-[24px] sm:rounded-[28px] bg-cream-banner text-cream-banner-foreground min-h-[260px] sm:min-h-[340px] md:min-h-[400px] shadow-card ring-1 ring-foreground/5 transition-all duration-500 hover:shadow-card-hover hover:-translate-y-0.5"
          >
            {/* Atmospheric base */}
            <div className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(110%_80%_at_100%_0%,rgba(255,255,255,0.4),transparent_55%)]" />
            <div className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(70%_50%_at_0%_100%,rgba(0,0,0,0.18),transparent_60%)]" />

            {/* Diagonal speed lines */}
            <svg aria-hidden className="pointer-events-none absolute inset-0 z-0 h-full w-full" viewBox="0 0 600 400" preserveAspectRatio="none">
              <g stroke="rgba(255,255,255,0.18)" strokeWidth="1" strokeLinecap="round">
                <line x1="0" y1="60" x2="180" y2="20" />
                <line x1="0" y1="100" x2="220" y2="55" />
                <line x1="0" y1="150" x2="160" y2="115" />
                <line x1="0" y1="320" x2="240" y2="280" />
                <line x1="0" y1="360" x2="200" y2="335" />
              </g>
              {/* Dashed delivery route arc */}
              <path
                d="M 30 340 Q 200 200, 380 280 T 580 200"
                fill="none"
                stroke="rgba(255,255,255,0.55)"
                strokeWidth="1.5"
                strokeDasharray="2 6"
                strokeLinecap="round"
              />
              {/* Origin & destination dots */}
              <circle cx="30" cy="340" r="4" fill="rgba(255,255,255,0.9)" />
              <circle cx="30" cy="340" r="9" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="1" />
              <circle cx="580" cy="200" r="4" fill="rgba(255,255,255,0.9)" />
              <circle cx="580" cy="200" r="9" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="1" />
            </svg>

            {/* Editorial numeral */}
            <span
              aria-hidden
              className="pointer-events-none absolute top-4 right-5 sm:top-6 sm:right-7 z-[1] font-display text-[88px] sm:text-[112px] md:text-[140px] leading-none text-cream-banner-foreground/15 select-none"
              style={{ fontWeight: 600, letterSpacing: "-0.04em" }}
            >
              02
            </span>

            {/* Content */}
            <div className="relative z-10 flex h-full flex-col justify-between gap-5 p-6 sm:p-8 md:p-10 pr-[42%] sm:pr-[44%] md:pr-[46%]">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-cream-banner-foreground/12 backdrop-blur-sm px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-cream-banner-foreground">
                  <Truck className="h-3 w-3" /> Door-to-Door
                </span>
                <h3 className="mt-4 font-display text-[26px] sm:text-[34px] md:text-[40px] lg:text-[46px] font-semibold leading-[1.05] tracking-tight [text-wrap:balance]">
                  Delivered <em className="not-italic italic text-cream-banner-foreground/90">on time</em>, every time.
                </h3>
                <p className="mt-3 max-w-[28ch] text-[13px] sm:text-[14px] leading-relaxed text-cream-banner-foreground/85">
                  Same-day balloon delivery across the Tampa Bay area, handled with care from our door to yours.
                </p>
              </div>

              {/* Ticket-stub footnote */}
              <div className="inline-flex w-fit items-stretch overflow-hidden rounded-md ring-1 ring-cream-banner-foreground/25 bg-cream-banner-foreground/8 backdrop-blur-sm">
                <span className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-cream-banner-foreground">
                  <Clock className="h-3 w-3" /> Same Day
                </span>
                <span className="border-l border-dashed border-cream-banner-foreground/40 px-3 py-1.5 text-[12px] font-medium text-cream-banner-foreground/90">
                  from <span className="font-bold">$40</span>
                </span>
              </div>
            </div>

            {/* Soft floor glow */}
            <div aria-hidden className="pointer-events-none absolute bottom-2 right-[5%] z-0 h-7 w-[44%] rounded-[50%] bg-foreground/25 blur-2xl" />

            {/* Delivery guy character */}
            <img
              src={balloonDeliveryGuyAsset.url}
              alt="Delivery rider with balloons on a scooter"
              className="pointer-events-none absolute bottom-2 right-3 sm:right-5 z-[2] h-auto max-h-[92%] w-auto max-w-[46%] object-contain object-bottom drop-shadow-lg"
              loading="lazy"
            />

            <Truck
              aria-hidden
              strokeWidth={1}
              className="pointer-events-none absolute -right-4 -bottom-4 z-0 h-[78%] w-[78%] text-cream-banner-foreground/15 transition-transform duration-700 ease-out group-hover:-translate-x-2"
            />
          </article>
        </div>
      </div>
    </section>
  );
};

export default PromoBanners;
