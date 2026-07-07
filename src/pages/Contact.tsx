import { useState, FormEvent } from "react";
import { Mail, MapPin, Phone, Clock, Send, Sparkles } from "lucide-react";
import { z } from "zod";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { toast } from "@/components/ui/sonner";
import StoreMap, { STORE_LOCATION, STORE_DIRECTIONS_URL } from "@/components/StoreMap";
import { supabase } from "@/integrations/supabase/client";

const HOURS = [
  { day: "Monday – Friday", time: "10:00 AM – 7:00 PM" },
  { day: "Saturday", time: "10:00 AM – 7:00 PM" },
  { day: "Sunday", time: "11:00 AM – 4:00 PM" },
];

const ADDRESS_LINE_1 = STORE_LOCATION.addressLine1;
const ADDRESS_LINE_2 = STORE_LOCATION.addressLine2;
const MAPS_DIRECTIONS = STORE_DIRECTIONS_URL;

const contactSchema = z.object({
  name: z.string().trim().min(1, "Please enter your name").max(100),
  email: z.string().trim().email("Enter a valid email").max(255),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  message: z.string().trim().min(1, "Tell us a bit about your event").max(1000),
});

const dotColors = ["bg-[#ff5b8a]", "bg-[#ffd23f]", "bg-[#3ec9ff]", "bg-[#7ed957]", "bg-[#b07cff]", "bg-[#ff8a3d]"];

const Contact = () => {
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = contactSchema.safeParse(form);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Please check the form");
      return;
    }
    setSubmitting(true);
    try {
      const key = `contact-${Date.now()}-${parsed.data.email}`;
      const [ownerRes, customerRes] = await Promise.all([
        supabase.functions.invoke("send-transactional-email", {
          body: {
            templateName: "new-contact-owner",
            idempotencyKey: `${key}-owner`,
            templateData: {
              name: parsed.data.name,
              email: parsed.data.email,
              phone: parsed.data.phone,
              message: parsed.data.message,
            },
          },
        }),
        supabase.functions.invoke("send-transactional-email", {
          body: {
            templateName: "contact-confirmation",
            recipientEmail: parsed.data.email,
            idempotencyKey: `${key}-customer`,
            templateData: {
              name: parsed.data.name,
              message: parsed.data.message,
            },
          },
        }),
      ]);
      if (ownerRes.error) throw ownerRes.error;
      if (customerRes.error) console.error("customer auto-reply failed", customerRes.error);
      toast.success("Thanks! We'll reply within one business day.");
      setForm({ name: "", email: "", phone: "", message: "" });
    } catch (err) {
      console.error("contact form send failed", err);
      toast.error("Couldn't send your message. Please email info@partyplanetbrandon.com directly.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh bg-background">
      <SEO
        title="Contact Party Planet Brandon — Party Supplies & Balloon Decor"
        description="Call, message, or visit Party Planet Brandon at 939 Oakfield Dr, Brandon, FL. Party supplies, custom balloon decor, and event planning for the Tampa Bay area."
      />
      <Header />

      <main className="mx-auto w-full max-w-[1380px] px-4 sm:px-6 lg:px-8">
        {/* Hero */}
        <section className="relative overflow-hidden pb-8 pt-10 sm:pb-12 sm:pt-16 md:pt-20">
          <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
            {dotColors.map((c, i) => (
              <span
                key={i}
                className={`absolute rounded-full ${c}`}
                style={{
                  left: `${[6, 18, 38, 62, 82, 92][i]}%`,
                  top: `${[20, 70, 12, 78, 22, 56][i]}%`,
                  width: `${[12, 8, 16, 10, 14, 8][i]}px`,
                  height: `${[12, 8, 16, 10, 14, 8][i]}px`,
                }}
              />
            ))}
          </div>

          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-foreground/15 bg-card px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-foreground">
              <span className="h-2 w-2 rounded-full bg-[#ff5b8a]" />
              Get in touch
              <span className="h-2 w-2 rounded-full bg-[#3ec9ff]" />
            </span>
            <h1
              className="mt-5 font-serif italic leading-[0.95] tracking-tight text-foreground"
              style={{ fontSize: "clamp(40px, 7vw, 84px)" }}
            >
              Let's plan something <span className="text-[#ff5b8a]">fun</span>.
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-[15px] leading-7 text-muted-foreground sm:text-[16px]">
              Questions about a custom bouquet, color match, or your big day? Drop us a line —
              or stop by the shop in Brandon, we'd love to say hi.
            </p>
          </div>
        </section>

        {/* Form + info */}
        <section className="grid gap-8 pb-16 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-12">
          {/* Form */}
          <form
            onSubmit={handleSubmit}
            className="rounded-3xl border border-foreground/10 bg-card p-6 shadow-sm sm:p-8"
          >
            <h2 className="font-serif italic text-2xl text-foreground sm:text-3xl">Send a message</h2>
            <p className="mt-1 text-sm text-muted-foreground">We reply within one business day.</p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <Field label="Name" required>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="h-11 w-full rounded-xl border border-foreground/15 bg-background px-3.5 text-[14px] text-foreground placeholder:text-muted-foreground focus:border-foreground/40 focus:outline-none"
                  placeholder="Your full name"
                />
              </Field>
              <Field label="Phone">
                <input
                  type="tel"
                  maxLength={30}
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="h-11 w-full rounded-xl border border-foreground/15 bg-background px-3.5 text-[14px] text-foreground placeholder:text-muted-foreground focus:border-foreground/40 focus:outline-none"
                  placeholder="(813) 555-0123"
                />
              </Field>
            </div>

            <div className="mt-4">
              <Field label="Email" required>
                <input
                  type="email"
                  required
                  maxLength={255}
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="h-11 w-full rounded-xl border border-foreground/15 bg-background px-3.5 text-[14px] text-foreground placeholder:text-muted-foreground focus:border-foreground/40 focus:outline-none"
                  placeholder="you@email.com"
                />
              </Field>
            </div>

            <div className="mt-4">
              <Field label="Message" required>
                <textarea
                  required
                  maxLength={1000}
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full rounded-xl border border-foreground/15 bg-background px-3.5 py-3 text-[14px] text-foreground placeholder:text-muted-foreground focus:border-foreground/40 focus:outline-none"
                  placeholder="Event date, colors, vibe, anything we should know…"
                />
              </Field>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-foreground px-6 text-[14px] font-semibold uppercase tracking-[0.16em] text-background transition-transform hover:-translate-y-0.5 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {submitting ? "Sending…" : "Send message"}
            </button>
          </form>

          {/* Info column */}
          <aside className="space-y-4">
            <InfoCard
              icon={<Phone className="h-4 w-4" />}
              accent="bg-[#ff5b8a]"
              label="CALL"
              value="(813) 324-7325"
              href="tel:8133247325"
            />
            <InfoCard
              icon={<Mail className="h-4 w-4" />}
              accent="bg-[#3ec9ff]"
              label="Email"
              value="info@partyplanetbrandon.com"
              href="mailto:info@partyplanetbrandon.com"
            />
            <InfoCard
              icon={<MapPin className="h-4 w-4" />}
              accent="bg-[#7ed957]"
              label="Visit the shop"
              value={`${ADDRESS_LINE_1}, ${ADDRESS_LINE_2}`}
              href={MAPS_DIRECTIONS}
              external
            />

            <div className="rounded-3xl border border-foreground/10 bg-card p-5 sm:p-6">
              <div className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-[#ffd23f]/20 text-foreground">
                  <Clock className="h-4 w-4" />
                </span>
                <h3 className="font-serif italic text-xl text-foreground">Business hours</h3>
              </div>
              <ul className="mt-4 divide-y divide-foreground/10">
                {HOURS.map((h) => (
                  <li key={h.day} className="flex items-center justify-between py-2.5 text-[14px]">
                    <span className="font-medium text-foreground">{h.day}</span>
                    <span className="text-muted-foreground">{h.time}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 inline-flex items-center gap-1.5 text-[12px] text-muted-foreground">
                <Sparkles className="h-3 w-3 text-[#ff5b8a]" />
                Holiday hours may vary — call ahead during peak weekends.
              </p>
            </div>
          </aside>
        </section>

        {/* Map */}
        <section className="pb-20">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                Find us
              </span>
              <h2 className="mt-1 font-serif italic text-3xl text-foreground sm:text-4xl">
                Stop by the shop.
              </h2>
            </div>
            <a
              href={MAPS_DIRECTIONS}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-foreground/20 bg-background px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-foreground transition-colors hover:bg-foreground hover:text-background"
            >
              <MapPin className="h-3.5 w-3.5" />
              Get directions
            </a>
          </div>

          <div className="overflow-hidden rounded-3xl border border-foreground/10 shadow-sm">
            <StoreMap className="h-[360px] w-full sm:h-[460px]" />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

const Field = ({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) => (
  <label className="block">
    <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
      {label} {required && <span className="text-[#ff5b8a]">*</span>}
    </span>
    {children}
  </label>
);

const InfoCard = ({
  icon,
  accent,
  label,
  value,
  href,
  external,
}: {
  icon: React.ReactNode;
  accent: string;
  label: string;
  value: string;
  href: string;
  external?: boolean;
}) => (
  <a
    href={href}
    {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
    className="group flex items-center gap-4 rounded-2xl border border-foreground/10 bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-foreground/25 hover:shadow-sm sm:p-5"
  >
    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-background ${accent}`}>
      {icon}
    </span>
    <div className="min-w-0">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{label}</p>
      <p className="truncate text-[15px] font-medium text-foreground">{value}</p>
    </div>
  </a>
);

export default Contact;