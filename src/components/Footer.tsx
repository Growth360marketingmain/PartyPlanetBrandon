import { Link } from "react-router-dom";
import { ArrowUpRight, Instagram, MapPin } from "lucide-react";
import { useState } from "react";

/**
 * Editorial "postcard" footer.
 * Cream background, oversized serif wordmark, asymmetric postcard card,
 * inline meta strip at the bottom. Completely different from the prior
 * dark footer with confetti, trust bar, and link columns.
 */

const TikTokIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
    <path d="M16.5 3a5.5 5.5 0 0 0 4.5 4.5v3a8.4 8.4 0 0 1-4.5-1.4v6.4a6 6 0 1 1-6-6c.34 0 .67.03 1 .1v3.1a3 3 0 1 0 2 2.8V3h3z" />
  </svg>
);

const Footer = () => {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const year = new Date().getFullYear();

  return (
    <footer
      className="relative w-full overflow-hidden border-t border-foreground/10"
      style={{ background: "hsl(var(--background))" }}
    >
      {/* Soft sage glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -left-32 top-24 h-[420px] w-[420px] rounded-full opacity-60 blur-3xl"
        style={{ background: "radial-gradient(circle, hsl(var(--sage) / 0.18), transparent 70%)" }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 bottom-0 h-[360px] w-[360px] rounded-full opacity-50 blur-3xl"
        style={{ background: "radial-gradient(circle, hsl(var(--logo-yellow) / 0.18), transparent 70%)" }}
      />

      <div className="relative mx-auto w-full max-w-[1450px] px-4 sm:px-6 pt-20 pb-8 md:pt-28">
        {/* === Hero wordmark row === */}
        <div className="grid grid-cols-1 items-end gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Oversized editorial wordmark */}
          <div className="lg:col-span-7">
            <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.28em] text-foreground/55">
              <span className="h-px w-10 bg-foreground/30" />
              Footer · No. {year}
            </p>
            <h2
              className="mt-6 font-display text-[64px] font-light leading-[0.92] tracking-[-0.02em] text-foreground sm:text-[88px] md:text-[112px] lg:text-[136px]"
            >
              Let's throw
              <br />
              <span className="italic text-sage">something</span>
              <span className="text-foreground"> loud.</span>
            </h2>
            <p className="mt-8 max-w-md text-[15px] leading-relaxed text-foreground/65">
              We're a small Tampa studio that builds balloon installs, costume
              looks, and the kind of parties people text about for weeks. Come
              say hi — or just send the brief.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="mailto:hello@partyplanet.com"
                className="group inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3.5 text-[14px] font-semibold text-background transition-all duration-300 hover:bg-sage hover:text-sage-foreground"
              >
                Start a project
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
              <a
                href="tel:+15551234567"
                className="inline-flex items-center gap-2 rounded-full border border-foreground/20 px-6 py-3.5 text-[14px] font-semibold text-foreground transition-colors hover:border-foreground/60"
              >
                (555) 123-4567
              </a>
            </div>
          </div>

          {/* Postcard card — tilted */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-[420px] rotate-[-2deg] transition-transform duration-500 hover:rotate-0">
              {/* paper */}
              <div className="relative rounded-[6px] bg-card p-6 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.25),0_8px_18px_-8px_rgba(0,0,0,0.15)] ring-1 ring-foreground/10">
                {/* stamp */}
                <div className="absolute -right-3 -top-3 grid h-20 w-20 rotate-[8deg] place-items-center rounded-[3px] bg-sage text-sage-foreground shadow-md ring-2 ring-background">
                  <div className="text-center leading-tight">
                    <p className="font-display text-[10px] uppercase tracking-widest opacity-80">Tampa</p>
                    <p className="font-display text-[22px] font-bold italic">FL</p>
                    <p className="text-[8px] font-bold uppercase tracking-widest opacity-80">'08</p>
                  </div>
                </div>

                {/* postmark */}
                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-dashed border-foreground/30 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-foreground/60">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sage" />
                  Studio open
                </div>

                <p className="font-display text-[20px] italic leading-snug text-foreground">
                  "Send us your wildest party brief — we'll send back balloons,
                  costumes, and a yes."
                </p>

                <div className="my-5 flex items-center gap-3">
                  <div className="h-px flex-1 bg-foreground/15" />
                  <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-foreground/40">
                    Mailing address
                  </span>
                  <div className="h-px flex-1 bg-foreground/15" />
                </div>

                <div className="flex items-start gap-3 text-[13.5px] leading-relaxed text-foreground/80">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sage" />
                  <div>
                    <p className="font-semibold text-foreground">Party Planet Studio</p>
                    <p>123 Celebration Ave</p>
                    <p>Tampa, FL 33602</p>
                  </div>
                </div>

                {/* hand-drawn signature line */}
                <div className="mt-6 border-t border-dashed border-foreground/20 pt-4">
                  <p className="font-display text-[14px] italic text-foreground/60">
                    — with love, the PP team x
                  </p>
                </div>
              </div>

              {/* tape strips */}
              <div className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 rotate-[-4deg] bg-logo-yellow/60 mix-blend-multiply" />
            </div>
          </div>
        </div>

        {/* === Newsletter strip === */}
        <div className="mt-20 grid grid-cols-1 items-center gap-6 rounded-2xl border border-foreground/10 bg-foreground/[0.03] p-6 md:grid-cols-[1fr_auto] md:p-8">
          <div>
            <p className="font-display text-[22px] leading-tight text-foreground md:text-[26px]">
              Get a weekly drop of party ideas.
              <span className="text-foreground/50"> No spam, just sparkle.</span>
            </p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (email) setSubmitted(true);
            }}
            className="flex w-full items-center gap-2 md:w-auto"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@email.com"
              className="h-12 w-full min-w-[260px] rounded-full border border-foreground/15 bg-background px-5 text-[14px] text-foreground placeholder:text-foreground/40 focus:border-foreground/50 focus:outline-none md:w-auto"
            />
            <button
              type="submit"
              className="h-12 shrink-0 rounded-full bg-sage px-6 text-[14px] font-semibold text-sage-foreground transition-colors hover:bg-foreground"
            >
              {submitted ? "Subscribed ✓" : "Subscribe"}
            </button>
          </form>
        </div>

        {/* === Inline meta strip === */}
        <div className="mt-16 flex flex-col gap-8 border-t border-foreground/10 pt-8 lg:flex-row lg:items-start lg:justify-between">
          {/* Quick links — inline, no columns */}
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-6 gap-y-3 text-[13.5px] text-foreground/70">
              {[
                "Shop",
                "Balloons",
                "Costumes",
                "Piñatas",
                "About",
                "Locations",
                "Delivery",
                "Returns",
                "Contact",
                "Gift Cards",
              ].map((l) => (
                <li key={l}>
                  <Link
                    to="#"
                    className="group/lk relative inline-flex items-center transition-colors hover:text-foreground"
                  >
                    {l}
                    <span className="absolute -bottom-0.5 left-0 h-px w-0 bg-foreground transition-all duration-300 group-hover/lk:w-full" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Socials */}
          <div className="flex items-center gap-2">
            {[
              { Icon: Instagram, label: "Instagram" },
              { Icon: TikTokIcon, label: "TikTok" },
            ].map(({ Icon, label }) => (
              <a
                key={label}
                href="#"
                aria-label={label}
                className="grid h-10 w-10 place-items-center rounded-full border border-foreground/15 text-foreground/70 transition-all hover:-translate-y-0.5 hover:border-foreground/60 hover:text-foreground"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        {/* === Bottom legal === */}
        <div className="mt-10 flex flex-col items-start justify-between gap-3 text-[12px] text-foreground/50 sm:flex-row sm:items-center">
          <p>© {year} Party Planet · Made with care in Tampa, FL</p>
          <ul className="flex flex-wrap gap-x-5">
            {["Privacy", "Terms", "Accessibility", "Cookies"].map((l) => (
              <li key={l}>
                <a href="#" className="transition-colors hover:text-foreground">{l}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
};

export default Footer;