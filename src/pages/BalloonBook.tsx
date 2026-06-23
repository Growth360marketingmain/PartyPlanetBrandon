import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Phone, Sparkles } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const CHAPTERS = [
  {
    n: "01",
    title: "Organic Arches & Garlands",
    body: "Lush, asymmetric installations built around your color story — perfect for entryways, photo walls, and head tables.",
  },
  {
    n: "02",
    title: "Number & Letter Marquees",
    body: "Jumbo mylar numbers and names, styled with coordinated latex clusters for birthdays, anniversaries, and grad parties.",
  },
  {
    n: "03",
    title: "Bouquets & Centerpieces",
    body: "Tabletop bouquets in every palette — from minimal monochrome to maximalist confetti, weighted and ready to go.",
  },
  {
    n: "04",
    title: "Corporate & Branded Builds",
    body: "Brand-matched color decks, logo toppers, and large-format backdrops for openings, launches, and conferences.",
  },
  {
    n: "05",
    title: "Themed & Character Designs",
    body: "Licensed characters, seasonal themes, and fully custom concepts — designed in studio and finished on site.",
  },
  {
    n: "06",
    title: "Ceiling & Floating Installs",
    body: "Helium ceilings, cloud nines, and floating accent clusters for ballrooms, venues, and statement spaces.",
  },
];

const BalloonBook = () => (
  <div className="min-h-screen bg-background text-foreground">
    <Header />

    {/* Hero */}
    <section className="relative overflow-hidden border-b border-header-border/50 bg-[hsl(225_45%_11%)] text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,hsl(var(--party-green)/0.18),transparent_60%)]"
      />
      <div className="relative mx-auto w-full max-w-[1200px] px-4 md:px-6 py-20 md:py-28">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.22em] text-white/75">
          <BookOpen className="h-3.5 w-3.5 text-party-green" aria-hidden />
          The Balloon Book
        </div>
        <h1 className="mt-5 max-w-3xl font-display text-4xl md:text-6xl font-semibold leading-[1.05] tracking-tight">
          A studio lookbook of every balloon design we build.
        </h1>
        <p className="mt-5 max-w-2xl text-base md:text-lg leading-relaxed text-white/70">
          Browse signature installations, color stories, and custom builds — the same playbook our designers use when planning your event.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            to="/contact"
            className="group inline-flex items-center gap-2 rounded-full bg-party-green px-6 py-3 text-[12px] font-bold uppercase tracking-[0.16em] text-background transition-all hover:-translate-y-0.5 hover:shadow-[0_14px_28px_-12px_hsl(var(--party-green)/0.6)]"
          >
            Plan with a designer
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <a
            href="tel:8133247325"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-[12px] font-bold uppercase tracking-[0.16em] text-white/90 transition-colors hover:border-white/40 hover:text-white"
          >
            <Phone className="h-3.5 w-3.5" aria-hidden />
            (813) 324-7325
          </a>
        </div>
      </div>
    </section>

    {/* Chapters */}
    <section className="mx-auto w-full max-w-[1200px] px-4 md:px-6 py-16 md:py-24">
      <div className="mb-10 flex items-end justify-between gap-6">
        <div>
          <p className="text-[10.5px] font-bold uppercase tracking-[0.28em] text-party-green">Chapters</p>
          <h2 className="mt-2 font-display text-3xl md:text-4xl font-semibold tracking-tight">
            What we design, build & install
          </h2>
        </div>
        <Sparkles className="hidden md:block h-6 w-6 text-party-green" aria-hidden />
      </div>
      <div className="grid gap-px overflow-hidden rounded-2xl border border-header-border/60 bg-header-border/60 md:grid-cols-2">
        {CHAPTERS.map((c) => (
          <article key={c.n} className="bg-card p-8 md:p-10 transition-colors hover:bg-sage-soft/30">
            <div className="flex items-baseline gap-4">
              <span className="font-display text-[28px] font-semibold text-party-green tabular-nums">{c.n}</span>
              <h3 className="font-display text-[20px] font-semibold tracking-tight">{c.title}</h3>
            </div>
            <p className="mt-3 pl-12 text-[14.5px] leading-relaxed text-foreground/70">{c.body}</p>
          </article>
        ))}
      </div>

      <div className="mt-12 rounded-2xl border border-header-border/60 bg-sage-soft/40 p-8 md:p-10 text-center">
        <p className="text-[10.5px] font-bold uppercase tracking-[0.22em] text-party-green">Ready to build?</p>
        <h3 className="mt-2 font-display text-2xl md:text-3xl font-semibold tracking-tight">
          Tell us your colors, theme & venue.
        </h3>
        <p className="mx-auto mt-3 max-w-xl text-[14px] leading-relaxed text-foreground/70">
          We'll send back a custom design board and quote within one business day.
        </p>
        <Link
          to="/contact"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-[12px] font-bold uppercase tracking-[0.16em] text-background transition-all hover:-translate-y-0.5"
        >
          Request a design
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </section>

    <Footer />
  </div>
);

export default BalloonBook;