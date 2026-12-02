import { Link } from "react-router-dom";
import { useId, useState, type FormEvent } from "react";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import {
  AlertCircle,
  Check,
  ChevronDown,
  Facebook,
  Instagram,
  Loader2,
  MapPin,
  Phone,
  ShieldCheck,
  Store,
  Truck,
} from "lucide-react";

import BrandLogo from "@/components/brand/BrandLogo";
import PaymentBadges from "@/components/footer/PaymentBadges";
import { useHalloweenSeason } from "@/lib/season/halloween";

/**
 * Footer — structured retail footer used on every page.
 *   1. Lavender newsletter band (heading left, signup right)
 *   2. Brand/contact column + Shop / Customer Service / About columns
 *      (columns collapse into accordions on phones)
 *   3. Thin trust strip: pickup, delivery, secure checkout
 *   4. Bottom row: copyright, cookie settings, accepted card brands
 * Every link points at an existing route.
 */

/** Yelp burst icon (actual brand mark) */
const YelpIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="m7.6885 15.1415-3.6715.8483c-.3769.0871-.755.183-1.1452.155-.2611-.0188-.5122-.0414-.7606-.213a1.179 1.179 0 0 1-.331-.3594c-.3486-.5519-.3656-1.3661-.3697-2.0004a6.2874 6.2874 0 0 1 .3314-2.0642 1.857 1.857 0 0 1 .1073-.2474 2.3426 2.3426 0 0 1 .1255-.2165 2.4572 2.4572 0 0 1 .1563-.1975 1.1736 1.1736 0 0 1 .399-.2831 1.082 1.082 0 0 1 .4592-.0837c.2355.0016.5139.052.91.1734.0555.0191.1237.0382.1856.0572.3277.1013.7048.2404 1.1499.3987.6863.2404 1.3663.487 2.0463.7397l1.2117.4423c.2217.0807.4363.18.6412.297.174.0984.3273.2298.4512.387a1.217 1.217 0 0 1 .192.4309 1.2205 1.2205 0 0 1-.872 1.4522c-.0468.0151-.0852.0239-.1085.0293l-1.105.2553-.0031-.001zM18.8208 7.565a1.8506 1.8506 0 0 0-.2042-.1754 2.4082 2.4082 0 0 0-.2077-.1394 2.3607 2.3607 0 0 0-.2269-.109 1.1705 1.1705 0 0 0-.482-.0796 1.0862 1.0862 0 0 0-.4498.1263c-.2107.1048-.4388.2732-.742.5551-.042.0417-.0947.0886-.142.133-.2502.2351-.5286.5252-.8599.863a114.6363 114.6363 0 0 0-1.5166 1.5629l-.8962.9293a4.1897 4.1897 0 0 0-.4466.5483 1.541 1.541 0 0 0-.2364.5459 1.2199 1.2199 0 0 0 .0107.4518l.0046.02a1.218 1.218 0 0 0 1.4184.923 1.162 1.162 0 0 0 .1105-.0213l4.7781-1.104c.3766-.087.7587-.1667 1.097-.3631.2269-.1316.4428-.262.5909-.5252a1.1793 1.1793 0 0 0 .1405-.4683c.0733-.6512-.2668-1.3908-.5403-1.963a6.2792 6.2792 0 0 0-1.2001-1.7103zM8.9703.0754a8.6724 8.6724 0 0 0-.83.1564c-.2754.066-.548.1383-.8146.2236-.868.2844-2.0884.8063-2.295 1.8065-.1165.5655.1595 1.1439.3737 1.66.2595.6254.614 1.1889.9373 1.7777.8543 1.5545 1.7245 3.0993 2.5922 4.6457.259.4617.5416 1.0464 1.043 1.2856a1.058 1.058 0 0 0 .1013.0383c.2248.0851.4699.1016.7041.0471a4.3015 4.3015 0 0 0 .0418-.0097 1.2136 1.2136 0 0 0 .5658-.3397 1.1033 1.1033 0 0 0 .079-.0822c.3463-.435.3454-1.0833.3764-1.6134.1042-1.771.2139-3.5423.3009-5.3142.0332-.6712.1055-1.3333.0655-2.0096-.0328-.5579-.0368-1.1984-.3891-1.6563-.6218-.8073-1.9476-.741-2.8523-.6158zm2.084 15.9505a1.1053 1.1053 0 0 0-1.2306-.4145 1.1398 1.1398 0 0 0-.1526.0633 1.4806 1.4806 0 0 0-.2171.1354c-.1992.1475-.3668.3392-.5196.5315-.0386.049-.074.1143-.12.1562l-.7686 1.0573a113.9168 113.9168 0 0 0-1.2913 1.789c-.278.3895-.5184.7184-.7083 1.0094-.036.0547-.0734.116-.1075.1647-.2277.3522-.3566.6092-.4228.8381a1.0945 1.0945 0 0 0-.046.4721c.0211.1655.0768.3246.1635.467.046.0715.0957.1406.1487.207a2.334 2.334 0 0 0 .1754.1825 1.843 1.843 0 0 0 .2108.1732c.5304.369 1.1112.6342 1.722.8391a6.0958 6.0958 0 0 0 1.5716.3004c.091.0046.1821.0025.2728-.006a2.3878 2.3878 0 0 0 .2506-.0351 2.3862 2.3862 0 0 0 .2447-.071 1.1927 1.1927 0 0 0 .4175-.2658c.1127-.113.1994-.249.2541-.3989.0889-.2214.1473-.5026.1857-.92.0034-.0593.0118-.1305.0177-.1958.0304-.3463.0443-.7531.0666-1.2315.0375-.7357.067-1.4681.0903-2.2026 0 0 .0495-1.3053.0494-1.306.0113-.3008.002-.6342-.0814-.9336a1.396 1.396 0 0 0-.1756-.4054zm8.6754 2.0439c-.1605-.176-.3878-.3514-.7462-.5682-.0518-.0288-.1124-.0674-.1684-.1009-.2985-.1795-.658-.3684-1.078-.5965a120.7615 120.7615 0 0 0-1.9427-1.042l-1.1515-.6107c-.0597-.0175-.1203-.0607-.1766-.0878-.2212-.1058-.4558-.2045-.6992-.2498a1.4915 1.4915 0 0 0-.2545-.0265 1.1527 1.1527 0 0 0-.1648.01 1.1077 1.1077 0 0 0-.9227.9133 1.4186 1.4186 0 0 0 .0159.439c.0563.3065.1932.6096.3346.875l.615 1.1526c.3422.65.6884 1.2963 1.0435 1.9406.229.4202.4196.7799.5982 1.078.0338.056.0721.1163.1011.1682.2173.3584.392.584.569.7458.1146.1107.252.195.4026.247.1583.0525.326.071.4919.0546a2.368 2.368 0 0 0 .251-.0435c.0817-.022.1622-.048.241-.0784a1.863 1.863 0 0 0 .2475-.1143 6.1018 6.1018 0 0 0 1.2818-.9597c.4596-.4522.8659-.9454 1.182-1.51.044-.08.0819-.163.1138-.2483a2.49 2.49 0 0 0 .0773-.2411c.0186-.083.033-.1669.0429-.2513a1.188 1.188 0 0 0-.0565-.491 1.0933 1.0933 0 0 0-.248-.4041z"/>
  </svg>
);

type LinkItem = { label: string; href: string };
type LinkGroup = { title: string; links: LinkItem[] };

const GROUPS: LinkGroup[] = [
  {
    title: "Shop",
    links: [
      { label: "Balloons", href: "/shop/balloons" },
      { label: "Balloon Bouquets", href: "/shop/balloons/bouquets" },
      { label: "Party Supplies", href: "/shop/party-supplies" },
      { label: "Costumes", href: "/shop/costumes" },
      { label: "Birthday", href: "/shop/birthdays" },
      { label: "Seasonal", href: "/shop/seasonal" },
      { label: "Plan My Party", href: "/plan-my-party" },
    ],
  },
  {
    title: "Customer Service",
    links: [
      { label: "Contact Us", href: "/contact" },
      { label: "Shipping & Delivery", href: "/delivery" },
      { label: "Store Pickup", href: "/delivery#pickup" },
      { label: "Returns & Exchanges", href: "/returns" },
      { label: "Track Order", href: "/track-order" },
      { label: "Costume Size Guide", href: "/size-guide" },
      { label: "FAQs", href: "/faqs" },
    ],
  },
  {
    title: "About Party Planet",
    links: [
      { label: "Our Story", href: "/about" },
      { label: "Visit Our Store", href: "/party-store-brandon-fl" },
      { label: "Balloon Décor", href: "/balloon-decor-arches-columns" },
      { label: "Helium Balloon Filling", href: "/helium-balloon-filling-brandon" },
      { label: "Party Planning Guides", href: "/guides" },
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms & Conditions", href: "/terms" },
    ],
  },
];

const TRUST = [
  { Icon: Store, title: "Local Store Pickup", note: "Free at our Brandon store", href: "/delivery#pickup" },
  { Icon: Truck, title: "Balloon Delivery", note: "Scheduled across Tampa Bay", href: "/balloon-delivery-tampa" },
  { Icon: ShieldCheck, title: "Secure Checkout", note: "Card payments processed by Stripe", href: null },
] as const;

const SOCIALS = [
  { Icon: Facebook, label: "Facebook", href: "https://www.facebook.com/partyplanetbrandon/" },
  { Icon: Instagram, label: "Instagram", href: "https://www.instagram.com/partyplanetbrandon/?hl=en" },
  { Icon: YelpIcon, label: "Yelp", href: "https://www.yelp.com/biz/party-planet-brandon" },
];

const CURRENT_YEAR = new Date().getFullYear();
const DIRECTIONS_URL =
  "https://www.google.com/maps/search/?api=1&query=939+Oakfield+Dr+Brandon+FL+33511";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const linkCls =
  "text-[15px] text-footer-body transition-colors hover:text-footer-heading hover:underline underline-offset-4";

/* ── Newsletter band ─────────────────────────────────────────────── */

type NlState = "idle" | "sending" | "done" | "error";

const Newsletter = () => {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<NlState>("idle");
  const [msg, setMsg] = useState("");
  const inputId = useId();
  const msgId = useId();

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (state === "sending") return;
    const value = email.trim();
    if (!EMAIL_RE.test(value) || value.length > 255) {
      setState("error");
      setMsg("Please enter a valid email address.");
      return;
    }
    setState("sending");
    setMsg("");
    const { data, error } = await supabase.functions.invoke("newsletter-subscribe", { body: { email: value } });
    let errMsg = (data as { error?: string } | null)?.error;
    if (error) {
      if (error instanceof FunctionsHttpError) {
        const body = await error.context.json().catch(() => null);
        errMsg = (body as { error?: string } | null)?.error;
      }
      errMsg = errMsg ?? "We couldn't sign you up right now. Please try again.";
    }
    if (errMsg) {
      setState("error");
      setMsg(errMsg);
      return;
    }
    setState("done");
    setEmail("");
    setMsg(
      (data as { already?: boolean } | null)?.already
        ? "You're already on our list. Thanks for staying in touch!"
        : "You're on the list. Thanks for subscribing!",
    );
  };

  return (
    <section aria-labelledby="footer-newsletter-title" className="bg-footer-newsletter text-footer-newsletter-foreground">
      <div className="mx-auto grid w-full max-w-[1280px] gap-6 px-5 py-10 sm:px-8 lg:grid-cols-[1fr_minmax(0,500px)] lg:items-center lg:gap-12 md:py-12 lg:px-10">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-footer-newsletter-foreground/60">
            Party Planet newsletter
          </p>
          <h2
            id="footer-newsletter-title"
            className="mt-2 text-[26px] font-semibold leading-tight tracking-[-0.02em] sm:text-[30px]"
          >
            Stay in the loop
          </h2>
          <p className="mt-2 max-w-[44ch] text-[15px] leading-relaxed text-footer-newsletter-foreground/75">
            Be the first to discover new arrivals, party inspiration, exclusive offers, and more.
          </p>
        </div>

        <div>
          <form noValidate onSubmit={onSubmit} className="flex flex-col gap-2.5 sm:flex-row sm:gap-2">
            <label htmlFor={inputId} className="sr-only">
              Email address
            </label>
            <input
              id={inputId}
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (state === "error" || state === "done") {
                  setState("idle");
                  setMsg("");
                }
              }}
              disabled={state === "sending"}
              maxLength={255}
              placeholder="Enter your email address"
              aria-invalid={state === "error"}
              aria-describedby={msg ? msgId : undefined}
              className="h-12 w-full min-w-0 sm:flex-1 rounded-lg border border-footer-newsletter-foreground/25 bg-footer-newsletter-foreground/[0.06] px-4 text-[16px] text-footer-newsletter-foreground placeholder:text-footer-newsletter-foreground/55 transition-colors focus:border-footer-newsletter-foreground/70 focus:bg-footer-newsletter-foreground/[0.1] focus:outline-none"
            />
            <button
              type="submit"
              disabled={state === "sending"}
              className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-footer-action px-7 text-[15px] font-semibold text-footer-action-foreground transition-colors hover:bg-footer-action-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-footer-newsletter-foreground/60 focus-visible:ring-offset-2 focus-visible:ring-offset-footer-newsletter disabled:opacity-80"
            >
              {state === "sending" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Subscribing…
                </>
              ) : state === "done" ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  Subscribed
                </>
              ) : (
                "Subscribe"
              )}
            </button>
          </form>
          <p
            id={msgId}
            role="status"
            aria-live="polite"
            className={`flex items-center gap-1.5 text-[13.5px] font-medium text-footer-newsletter-foreground ${msg ? "mt-2.5" : ""}`}
          >
            {msg && state === "error" && <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />}
            {msg && state === "done" && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
            {msg}
          </p>
          <p className="mt-3 text-[12.5px] leading-relaxed text-footer-newsletter-foreground/60">
            By subscribing you agree to our{" "}
            <Link
              to="/privacy"
              className="underline underline-offset-2 hover:text-footer-newsletter-foreground"
            >
              Privacy Policy
            </Link>
            . Unsubscribe anytime.
          </p>
        </div>
      </div>
    </section>
  );
};

/* ── Link column (accordion on phones) ───────────────────────────── */

const LinkColumn = ({ group }: { group: LinkGroup }) => {
  const [open, setOpen] = useState(false);
  const listId = useId();
  return (
    <nav aria-label={group.title} className="border-b border-footer-rule md:border-0">
      <h3 className="text-[15px] font-semibold text-footer-heading">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={listId}
          className="flex w-full items-center justify-between py-4 text-left md:hidden"
        >
          {group.title}
          <ChevronDown
            className={`h-5 w-5 text-footer-body transition-transform duration-200 ${open ? "rotate-180" : ""}`}
            strokeWidth={1.5}
            aria-hidden="true"
          />
        </button>
        <span className="hidden md:block">{group.title}</span>
      </h3>
      <ul id={listId} className={`${open ? "block" : "hidden"} space-y-0.5 pb-4 md:mt-4 md:block md:space-y-1.5 md:pb-0`}>
        {group.links.map((item) => (
          <li key={item.href + item.label}>
            <Link to={item.href} className={linkCls}>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
};

/* ── Footer ──────────────────────────────────────────────────────── */

const Footer = () => {
  const halloweenOn = useHalloweenSeason().active;

  return (
    <footer className={`pp-footer w-full pb-24 sm:pb-0 ${halloweenOn ? "pp-footer-seasonal" : ""}`}>
      <Newsletter />

      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-10">
        {/* Main columns */}
        <div className="grid gap-8 pt-10 md:grid-cols-2 md:gap-x-8 md:gap-y-10 md:pt-14 lg:grid-cols-[1.35fr_1fr_1fr_1fr] lg:gap-x-10">
          {/* Brand + contact */}
          <div className="md:col-span-2 lg:col-span-1">
            <BrandLogo size="sm" />
            <p className="mt-4 max-w-[36ch] text-[15px] leading-relaxed text-footer-body">
              Brandon's party store for balloons, bouquets, costumes and party supplies, with local balloon
              delivery across Tampa Bay.
            </p>
            <ul className="mt-5 space-y-2.5 text-[15px]">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-[18px] w-[18px] shrink-0 text-footer-heading/70" strokeWidth={1.5} aria-hidden="true" />
                <span>
                  939 Oakfield Dr, Brandon, FL 33511
                  <a
                    href={DIRECTIONS_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="block text-[13.5px] text-footer-heading underline underline-offset-4 hover:opacity-80"
                  >
                    Get directions
                  </a>
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-1 h-[18px] w-[18px] shrink-0 text-footer-heading/70" strokeWidth={1.5} aria-hidden="true" />
                <span>
                  <a href="tel:+18133247325" className="font-medium text-footer-heading hover:underline underline-offset-4">
                    (813) 324-7325
                  </a>
                  <span className="block text-[13.5px]">Mon–Sat 10 AM–7 PM · Sun 11 AM–4 PM</span>
                </span>
              </li>
            </ul>
            <ul className="mt-5 flex items-center gap-2.5" aria-label="Follow Party Planet">
              {SOCIALS.map(({ Icon, label, href }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={label}
                    className="grid h-10 w-10 place-items-center rounded-full border border-footer-rule text-footer-heading transition-colors hover:border-footer-heading/40 hover:bg-background"
                  >
                    <Icon className="h-[18px] w-[18px]" strokeWidth={1.5} />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Link columns */}
          <div className="border-t border-footer-rule md:contents md:border-0">
            {GROUPS.map((g) => (
              <LinkColumn key={g.title} group={g} />
            ))}
          </div>
        </div>

        {/* Trust strip */}
        <ul className="mt-10 grid grid-cols-1 gap-4 border-y border-footer-rule py-6 sm:grid-cols-3 sm:gap-6 md:mt-14">
          {TRUST.map(({ Icon, title, note, href }) => {
            const body = (
              <>
                <Icon className="h-7 w-7 shrink-0 text-footer-accent" strokeWidth={1.25} aria-hidden="true" />
                <span>
                  <span className="block text-[13px] font-semibold uppercase tracking-[0.06em] text-footer-heading underline-offset-4 group-hover:underline">
                    {title}
                  </span>
                  <span className="block text-[13.5px] text-footer-body">{note}</span>
                </span>
              </>
            );
            return (
              <li key={title}>
                {href ? (
                  <Link to={href} className="group flex items-center gap-3.5">
                    {body}
                  </Link>
                ) : (
                  <div className="flex items-center gap-3.5">{body}</div>
                )}
              </li>
            );
          })}
        </ul>

        {/* Bottom row */}
        <div className="flex flex-col gap-4 py-6 md:flex-row md:items-center md:justify-between">
          <p className="text-[13.5px] text-footer-body">
            © {CURRENT_YEAR} Party Planet Brandon. All rights reserved.
            <span className="mx-2 text-footer-rule" aria-hidden="true">|</span>
            <Link to="/cookies" className="underline-offset-4 hover:text-footer-heading hover:underline">
              Cookie Settings
            </Link>
          </p>
          <PaymentBadges />
        </div>
      </div>
    </footer>
  );
};

export default Footer;
