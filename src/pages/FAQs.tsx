import { useMemo, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { HelpCircle, Phone, Mail, MapPin, Search, ArrowRight, Info } from "lucide-react";
import { Link } from "react-router-dom";

// `a` is the display answer (may include links). `plain` is the plain-text
// version emitted in the FAQPage JSON-LD — required whenever `a` is JSX so
// Google Rich Results doesn't fall back to duplicating the question.
const FAQ_GROUPS: {
  category: string;
  items: { q: string; a: React.ReactNode; plain?: string }[];
}[] = [
  {
    category: "Orders & Shopping",
    items: [
      {
        q: "How do I place an order?",
        a: "Browse our shop, pick your items, choose any options (like inflation for foil balloons), and add them to your cart. When you're ready, head to checkout, enter your delivery or pickup details, and pay securely with a card. You'll get a confirmation email with your order number right after checkout.",
      },
      {
        q: "Can I change or cancel my order after placing it?",
        a: "If your order hasn't been prepared or shipped yet, give us a call at (813) 324-7325 as soon as possible and we'll do our best to update or cancel it. Once balloons are inflated or an order has shipped, we're not able to make changes.",
      },
      {
        q: "Do I need an account to check out?",
        a: "Nope — guest checkout is available for everyone. Just enter your email and shipping info at checkout.",
      },
    ],
  },
  {
    category: "Balloons",
    items: [
      {
        q: "Are latex balloons sold individually?",
        a: "Latex balloons are sold by the bag only — we don't sell them by the single balloon online. The quantity per bag is listed on each product page.",
      },
      {
        q: "Do you inflate balloons?",
        a: "Yes! Foil (mylar) balloons can be ordered inflated with helium. On each foil product page, choose 'Inflated' and we'll add the size-based inflation fee. Inflated balloons are pickup or local delivery only — they can't ship.",
      },
      {
        q: "How much does balloon inflation cost?",
        a: "Inflation is priced by balloon size: Standard $1.50, Super $3.50, Jumbo $5.00, and Jumbo Plus $7.00. The correct fee is added automatically when you select 'Inflated'.",
      },
      {
        q: "How long will my helium balloons last?",
        a: "Foil balloons typically float 3–7 days, and latex balloons treated with Hi-Float can float 12+ hours. Keep balloons out of heat, direct sun, and cars — extreme temperatures shorten float time significantly.",
      },
      {
        q: "Do you build custom balloon bouquets?",
        plain:
          "Yes — try our custom bouquet builder at /shop/balloons/bouquets to design your own, or browse pre-made bouquets in our Balloons collection.",
        a: (
          <>
            Yes — try our{" "}
            <Link to="/shop/balloons/bouquets" className="font-semibold text-sage underline">
              custom bouquet builder
            </Link>{" "}
            to design your own, or browse pre-made bouquets in our Balloons collection.
          </>
        ),
      },
    ],
  },
  {
    category: "Delivery & Pickup",
    items: [
      {
        q: "Do you deliver balloons?",
        a: "Yes, we deliver inflated balloon bouquets across Tampa Bay up to 75 driving miles from our Brandon, FL store, and you can book your delivery date and time online at checkout — same day when slots are open. Delivery starts at $40 for orders within 5 miles — see our full rate card on the Delivery page.",
      },
      {
        q: "How much does balloon delivery cost?",
        a: "Under 5 mi: $40 · Under 10 mi: $50 · 15 mi: $60 · 20 mi: $70 · 21–25 mi: $75 · Under 35 mi: $85 · 45 mi: $100 · 50+ mi: $125 · 75–85 mi: $200. Your exact fee is calculated at checkout based on your address.",
      },
      {
        q: "Can I pick up my order in-store?",
        a: "Absolutely. Local pickup is free at our Brandon store at 939 Oakfield Dr, Brandon, FL 33511. You'll get a notification when your order is ready.",
      },
      {
        q: "How long does shipping take?",
        a: "Standard shipping typically arrives in 3–7 business days. Live rates and delivery estimates are shown at checkout based on your address. Inflated balloons and bouquets cannot be shipped — only latex bags and packaged party supplies.",
      },
    ],
  },
  {
    category: "Returns & Support",
    items: [
      {
        q: "What is your return policy?",
        plain:
          "All balloon sales (latex, foil, inflated, and bouquets) are final. For other party supplies, unopened items in original condition may be returned within 10 days. See our full returns policy at /returns for details.",
        a: (
          <>
            All balloon sales (latex, foil, inflated, and bouquets) are final. For other party
            supplies, unopened items in original condition may be returned within 10 days. See our{" "}
            <Link to="/returns" className="font-semibold text-sage underline">
              full returns policy
            </Link>{" "}
            for details.
          </>
        ),
      },
      {
        q: "What if my order arrives damaged?",
        a: "We're sorry! Please contact us within 48 hours of receiving your order with photos of the damage and your order number. We'll make it right with a replacement or refund on the affected item.",
      },
      {
        q: "What payment methods do you accept?",
        a: "We accept all major credit and debit cards (Visa, Mastercard, American Express, Discover) through our secure Stripe checkout. Apple Pay and Google Pay are also supported on compatible devices.",
      },
      {
        q: "How do I contact customer service?",
        plain:
          "Call us at (813) 324-7325 during business hours, or reach out through our Contact page at /contact. We usually respond within one business day.",
        a: (
          <>
            Call us at{" "}
            <a href="tel:8133247325" className="font-semibold text-sage underline">
              (813) 324-7325
            </a>{" "}
            during business hours, or reach out through our{" "}
            <Link to="/contact" className="font-semibold text-sage underline">
              Contact page
            </Link>
            . We usually respond within one business day.
          </>
        ),
      },
      {
        q: "Do you host or plan events?",
        a: "We specialize in supplying decor, balloons, and party goods — we don't handle event coordination, but our team can help you pick out everything you need and build custom balloon installations for pickup or delivery.",
      },
    ],
  },
];

const FAQs = () => {
  const [query, setQuery] = useState("");
  const flatFaqs = FAQ_GROUPS.flatMap((g) => g.items);

  const normalized = query.trim().toLowerCase();
  const filteredGroups = useMemo(() => {
    if (!normalized) return FAQ_GROUPS;
    return FAQ_GROUPS
      .map((g) => ({
        ...g,
        items: g.items.filter((item) => {
          const answerText = typeof item.a === "string" ? item.a : "";
          return (
            item.q.toLowerCase().includes(normalized) ||
            answerText.toLowerCase().includes(normalized)
          );
        }),
      }))
      .filter((g) => g.items.length > 0);
  }, [normalized]);

  const totalMatches = filteredGroups.reduce((n, g) => n + g.items.length, 0);

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: flatFaqs.map(({ q, a, plain }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: {
        "@type": "Answer",
        text: plain ?? (typeof a === "string" ? a : q),
      },
    })),
  };

  return (
    <div className="min-h-dvh w-full bg-background">
      <SEO
        title="FAQs — Party Planet Brandon"
        description="Answers about balloons, delivery, pickup, orders, and party planning at Party Planet Brandon in Brandon, Florida."
        path="/faqs"
        jsonLd={structuredData}
      />
      <Header />
      <main className="mx-auto w-full max-w-4xl px-4 py-10 md:px-6 md:py-14">
        <div className="mb-10 text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-sage-soft px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-sage">
            <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" /> Help center
          </span>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-foreground md:text-5xl">
            Frequently Asked Questions
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base text-foreground/70">
            Everything you need to know about ordering, balloons, delivery, and returns at Party
            Planet Brandon.
          </p>
        </div>

        {/* Search + category quick nav */}
        <div className="mb-8 rounded-2xl border border-black/[0.06] bg-white p-4 shadow-[0_6px_20px_-18px_rgba(15,23,42,0.5)] md:p-5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" aria-hidden="true" />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search questions (e.g. delivery, inflation, returns)"
              aria-label="Search FAQs"
              className="h-11 pl-9"
            />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {FAQ_GROUPS.map((g) => {
              const id = g.category.replace(/\s+/g, "-").toLowerCase();
              return (
                <a
                  key={g.category}
                  href={`#${id}`}
                  className="rounded-full border border-black/[0.06] bg-sage-soft/60 px-3 py-1 text-[12px] font-semibold text-foreground/75 transition-colors hover:bg-sage hover:text-white"
                >
                  {g.category}
                </a>
              );
            })}
          </div>
          {normalized && (
            <p className="mt-3 text-xs text-foreground/60">
              {totalMatches} {totalMatches === 1 ? "match" : "matches"} for "{query}"
            </p>
          )}
        </div>

        {filteredGroups.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-foreground/15 bg-white p-8 text-center">
            <Info className="mx-auto h-6 w-6 text-foreground/40" aria-hidden="true" />
            <p className="mt-2 text-sm text-foreground/70">
              No FAQs matched your search. Try a different word, or{" "}
              <Link to="/contact" className="font-semibold text-sage underline">
                contact our team
              </Link>
              .
            </p>
          </div>
        ) : (
        <div className="space-y-10">
          {filteredGroups.map((group) => (
            <section key={group.category}>
              <h2
                id={group.category.replace(/\s+/g, "-").toLowerCase()}
                className="mb-4 scroll-mt-24 text-lg font-extrabold tracking-tight text-foreground"
              >
                {group.category}
              </h2>
              <Accordion type="single" collapsible className="w-full space-y-2">
                {group.items.map((item, idx) => (
                  <AccordionItem
                    key={idx}
                    value={`${group.category}-${idx}`}
                    className="rounded-xl border border-black/[0.06] bg-white px-4 shadow-[0_6px_20px_-18px_rgba(15,23,42,0.5)]"
                  >
                    <AccordionTrigger className="text-left text-[15px] font-semibold text-foreground hover:no-underline">
                      {item.q}
                    </AccordionTrigger>
                    <AccordionContent className="text-[14.5px] leading-relaxed text-foreground/75">
                      {item.a}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </section>
          ))}
        </div>
        )}

        {/* About link */}
        <div className="mt-10 flex items-center justify-between gap-4 rounded-2xl border border-black/[0.06] bg-white p-5">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-sage">About us</div>
            <p className="mt-1 text-sm text-foreground/70">
              Want to know more about the store, our team, and how we got started?
            </p>
          </div>
          <Link
            to="/about"
            className="group inline-flex shrink-0 items-center gap-2 rounded-full bg-foreground px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-background transition-transform hover:-translate-y-0.5"
          >
            Meet the team
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="mt-14 rounded-2xl border border-black/[0.06] bg-[hsl(var(--footer-surface))] p-6 md:p-8">
          <h2 className="text-xl font-extrabold tracking-tight text-foreground">
            Still have questions?
          </h2>
          <p className="mt-1 text-sm text-foreground/70">
            Our team is here to help — reach out any way you like.
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <a
              href="tel:8133247325"
              className="flex items-center gap-3 rounded-xl bg-white p-4 ring-1 ring-black/[0.05] transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <Phone className="h-5 w-5 text-sage" aria-hidden="true" />
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wide text-foreground/50">
                  Call
                </div>
                <div className="text-sm font-bold text-foreground">(813) 324-7325</div>
              </div>
            </a>
            <Link
              to="/contact"
              className="flex items-center gap-3 rounded-xl bg-white p-4 ring-1 ring-black/[0.05] transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <Mail className="h-5 w-5 text-sage" aria-hidden="true" />
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wide text-foreground/50">
                  Message
                </div>
                <div className="text-sm font-bold text-foreground">Contact form</div>
              </div>
            </Link>
            <a
              href="https://maps.google.com/?q=939+Oakfield+Dr+Brandon+FL+33511"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 rounded-xl bg-white p-4 ring-1 ring-black/[0.05] transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <MapPin className="h-5 w-5 text-sage" aria-hidden="true" />
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wide text-foreground/50">
                  Visit
                </div>
                <div className="text-sm font-bold text-foreground">939 Oakfield Dr, Brandon FL</div>
              </div>
            </a>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default FAQs;