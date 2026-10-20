import { Link } from "react-router-dom";
import { useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Facebook, Instagram, MapPin, Phone, Clock } from "lucide-react";

import BrandLogo from "@/components/brand/BrandLogo";
import HalloweenFooterEdge from "@/components/halloween/HalloweenFooterEdge";
import { useHalloweenSeason } from "@/lib/season/halloween";

/**
 * Footer — minimal Relume-style layout.
 *   • Brand + newsletter (left)
 *   • Shop / Help link columns (middle)
 *   • Follow us social column (right)
 *   • Store info row (address, phone, hours)
 *   • Thin bottom bar with copyright + legal
 *   • During Halloween season: themed night skin with a decorative edge
 */

/** Yelp burst icon (actual brand mark) */
const YelpIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="m7.6885 15.1415-3.6715.8483c-.3769.0871-.755.183-1.1452.155-.2611-.0188-.5122-.0414-.7606-.213a1.179 1.179 0 0 1-.331-.3594c-.3486-.5519-.3656-1.3661-.3697-2.0004a6.2874 6.2874 0 0 1 .3314-2.0642 1.857 1.857 0 0 1 .1073-.2474 2.3426 2.3426 0 0 1 .1255-.2165 2.4572 2.4572 0 0 1 .1563-.1975 1.1736 1.1736 0 0 1 .399-.2831 1.082 1.082 0 0 1 .4592-.0837c.2355.0016.5139.052.91.1734.0555.0191.1237.0382.1856.0572.3277.1013.7048.2404 1.1499.3987.6863.2404 1.3663.487 2.0463.7397l1.2117.4423c.2217.0807.4363.18.6412.297.174.0984.3273.2298.4512.387a1.217 1.217 0 0 1 .192.4309 1.2205 1.2205 0 0 1-.872 1.4522c-.0468.0151-.0852.0239-.1085.0293l-1.105.2553-.0031-.001zM18.8208 7.565a1.8506 1.8506 0 0 0-.2042-.1754 2.4082 2.4082 0 0 0-.2077-.1394 2.3607 2.3607 0 0 0-.2269-.109 1.1705 1.1705 0 0 0-.482-.0796 1.0862 1.0862 0 0 0-.4498.1263c-.2107.1048-.4388.2732-.742.5551-.042.0417-.0947.0886-.142.133-.2502.2351-.5286.5252-.8599.863a114.6363 114.6363 0 0 0-1.5166 1.5629l-.8962.9293a4.1897 4.1897 0 0 0-.4466.5483 1.541 1.541 0 0 0-.2364.5459 1.2199 1.2199 0 0 0 .0107.4518l.0046.02a1.218 1.218 0 0 0 1.4184.923 1.162 1.162 0 0 0 .1105-.0213l4.7781-1.104c.3766-.087.7587-.1667 1.097-.3631.2269-.1316.4428-.262.5909-.5252a1.1793 1.1793 0 0 0 .1405-.4683c.0733-.6512-.2668-1.3908-.5403-1.963a6.2792 6.2792 0 0 0-1.2001-1.7103zM8.9703.0754a8.6724 8.6724 0 0 0-.83.1564c-.2754.066-.548.1383-.8146.2236-.868.2844-2.0884.8063-2.295 1.8065-.1165.5655.1595 1.1439.3737 1.66.2595.6254.614 1.1889.9373 1.7777.8543 1.5545 1.7245 3.0993 2.5922 4.6457.259.4617.5416 1.0464 1.043 1.2856a1.058 1.058 0 0 0 .1013.0383c.2248.0851.4699.1016.7041.0471a4.3015 4.3015 0 0 0 .0418-.0097 1.2136 1.2136 0 0 0 .5658-.3397 1.1033 1.1033 0 0 0 .079-.0822c.3463-.435.3454-1.0833.3764-1.6134.1042-1.771.2139-3.5423.3009-5.3142.0332-.6712.1055-1.3333.0655-2.0096-.0328-.5579-.0368-1.1984-.3891-1.6563-.6218-.8073-1.9476-.741-2.8523-.6158zm2.084 15.9505a1.1053 1.1053 0 0 0-1.2306-.4145 1.1398 1.1398 0 0 0-.1526.0633 1.4806 1.4806 0 0 0-.2171.1354c-.1992.1475-.3668.3392-.5196.5315-.0386.049-.074.1143-.12.1562l-.7686 1.0573a113.9168 113.9168 0 0 0-1.2913 1.789c-.278.3895-.5184.7184-.7083 1.0094-.036.0547-.0734.116-.1075.1647-.2277.3522-.3566.6092-.4228.8381a1.0945 1.0945 0 0 0-.046.4721c.0211.1655.0768.3246.1635.467.046.0715.0957.1406.1487.207a2.334 2.334 0 0 0 .1754.1825 1.843 1.843 0 0 0 .2108.1732c.5304.369 1.1112.6342 1.722.8391a6.0958 6.0958 0 0 0 1.5716.3004c.091.0046.1821.0025.2728-.006a2.3878 2.3878 0 0 0 .2506-.0351 2.3862 2.3862 0 0 0 .2447-.071 1.1927 1.1927 0 0 0 .4175-.2658c.1127-.113.1994-.249.2541-.3989.0889-.2214.1473-.5026.1857-.92.0034-.0593.0118-.1305.0177-.1958.0304-.3463.0443-.7531.0666-1.2315.0375-.7357.067-1.4681.0903-2.2026 0 0 .0495-1.3053.0494-1.306.0113-.3008.002-.6342-.0814-.9336a1.396 1.396 0 0 0-.1756-.4054zm8.6754 2.0439c-.1605-.176-.3878-.3514-.7462-.5682-.0518-.0288-.1124-.0674-.1684-.1009-.2985-.1795-.658-.3684-1.078-.5965a120.7615 120.7615 0 0 0-1.9427-1.042l-1.1515-.6107c-.0597-.0175-.1203-.0607-.1766-.0878-.2212-.1058-.4558-.2045-.6992-.2498a1.4915 1.4915 0 0 0-.2545-.0265 1.1527 1.1527 0 0 0-.1648.01 1.1077 1.1077 0 0 0-.9227.9133 1.4186 1.4186 0 0 0 .0159.439c.0563.3065.1932.6096.3346.875l.615 1.1526c.3422.65.6884 1.2963 1.0435 1.9406.229.4202.4196.7799.5982 1.078.0338.056.0721.1163.1011.1682.2173.3584.392.584.569.7458.1146.1107.252.195.4026.247.1583.0525.326.071.4919.0546a2.368 2.368 0 0 0 .251-.0435c.0817-.022.1622-.048.241-.0784a1.863 1.863 0 0 0 .2475-.1143 6.1018 6.1018 0 0 0 1.2818-.9597c.4596-.4522.8659-.9454 1.182-1.51.044-.08.0819-.163.1138-.2483a2.49 2.49 0 0 0 .0773-.2411c.0186-.083.033-.1669.0429-.2513a1.188 1.188 0 0 0-.0565-.491 1.0933 1.0933 0 0 0-.248-.4041z"/>
  </svg>
);

type LinkItem = { label: string; href: string };

const SHOP: LinkItem[] = [
  { label: "Balloons", href: "/shop/balloons" },
  { label: "Birthday", href: "/shop/birthdays" },
  { label: "Graduation", href: "/shop/graduation" },
  { label: "Costumes", href: "/shop/costumes" },
  { label: "Seasonal & Holiday", href: "/shop/seasonal" },
  { label: "Themes & Occasions", href: "/shop/themes-occasions" },
];

const HELP: LinkItem[] = [
  { label: "Plan My Party", href: "/plan-my-party" },
  { label: "Contact", href: "/contact" },
  { label: "Delivery", href: "/delivery" },
  { label: "Returns & Refunds", href: "/returns" },
  { label: "Costume Size Guide", href: "/size-guide" },
  { label: "Party Planning Guides", href: "/guides" },
  { label: "Saved Items", href: "/favorites" },
  { label: "FAQs", href: "/faqs" },
  { label: "About", href: "/about" },
];

const LOCAL: LinkItem[] = [
  { label: "Party Store in Brandon, FL", href: "/party-store-brandon-fl" },
  { label: "Balloon Bouquets in Tampa", href: "/balloon-bouquets-tampa" },
  { label: "Balloon Delivery in Tampa", href: "/balloon-delivery-tampa" },
  { label: "Halloween Costumes in Tampa", href: "/halloween-costumes-tampa" },
  { label: "Helium Balloon Filling", href: "/helium-balloon-filling-brandon" },
  { label: "Balloon Arches & Decor", href: "/balloon-decor-arches-columns" },
];

const SOCIALS = [
  { Icon: Facebook, label: "Facebook", href: "https://www.facebook.com/partyplanetbrandon/" },
  { Icon: Instagram, label: "Instagram", href: "https://www.instagram.com/partyplanetbrandon/?hl=en" },
  { Icon: YelpIcon, label: "Yelp", href: "https://www.yelp.com/biz/party-planet-brandon" },
];

const CURRENT_YEAR = new Date().getFullYear();

const DIRECTIONS_URL =
  "https://www.google.com/maps/search/?api=1&query=939+Oakfield+Dr+Brandon+FL+33511";

const Footer = () => {
  const halloweenOn = useHalloweenSeason().active;
  const [nlEmail, setNlEmail] = useState("");
  const [nlState, setNlState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [nlMsg, setNlMsg] = useState("");

  // Themed class sets — Halloween night vs. the regular light skin.
  const cls = halloweenOn
    ? {
        muted: "text-hw-ghost/70",
        heading: "text-hw-orange",
        link: "text-hw-fog hover:text-hw-candle hover:underline underline-offset-4",
        rule: "border-hw-purple/30",
        ruleSoft: "border-hw-purple/20",
        socialPill:
          "border-hw-purple/40 bg-hw-surface/70 text-hw-fog hover:border-hw-orange/60 hover:text-hw-candle",
        input:
          "border-hw-purple/40 bg-hw-surface/80 text-hw-ghost placeholder:text-hw-fog/60 focus:border-hw-orange",
        subscribe:
          "border border-hw-orange-deep bg-gradient-to-b from-hw-candle to-hw-orange text-hw-bg hover:brightness-110",
        legal: "text-hw-fog hover:text-hw-candle",
        icon: "text-hw-candle",
      }
    : {
        muted: "text-foreground/70",
        heading: "text-foreground",
        link: "text-foreground/75 hover:text-foreground hover:underline underline-offset-4",
        rule: "border-foreground/15",
        ruleSoft: "border-foreground/10",
        socialPill:
          "border-foreground/15 bg-background/60 text-foreground/85 hover:border-foreground/30 hover:text-foreground",
        input:
          "border-foreground/30 bg-background text-foreground placeholder:text-foreground/70 focus:border-foreground/60",
        subscribe:
          "border border-foreground/20 bg-background text-foreground hover:bg-foreground hover:text-background",
        legal: "text-foreground hover:opacity-70",
        icon: "text-foreground/70",
      };

  const onSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    if (nlState === "sending") return;
    setNlState("sending");
    setNlMsg("");
    const { data, error } = await supabase.functions.invoke("newsletter-subscribe", { body: { email: nlEmail } });
    const errMsg = (data as { error?: string } | null)?.error;
    if (error || errMsg) {
      setNlState("error");
      setNlMsg(errMsg ?? "We couldn't sign you up right now. Please try again.");
      return;
    }
    setNlState("done");
    setNlEmail("");
    setNlMsg("You're on the list — thanks for subscribing!");
  };

  return (
    <>
    {halloweenOn && <HalloweenFooterEdge />}
    <footer
      className={`w-full pt-12 pb-24 sm:pb-10 md:pt-16 lg:pt-20 ${
        halloweenOn ? "hw-footer-night bg-hw-bg text-hw-ghost" : "bg-[hsl(var(--footer-surface))]"
      }`}
    >
      <div className="mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:px-8">
        {/* ── Top section ── */}
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand + newsletter */}
          <div className="sm:col-span-2 lg:col-span-5">
            <Link to="/" aria-label="Party Planet — home" className="inline-flex">
              <BrandLogo size="default" />
            </Link>
            <p className={`mt-5 max-w-[44ch] text-[14px] leading-relaxed ${cls.muted}`}>
              Join our newsletter to stay up to date on new arrivals and party inspiration.
            </p>

            <form
              className="mt-4 flex w-full max-w-md flex-col gap-2 sm:flex-row sm:items-stretch"
              onSubmit={onSubscribe}
            >
              <input
                type="email"
                required
                value={nlEmail}
                onChange={(e) => setNlEmail(e.target.value)}
                disabled={nlState === "sending"}
                maxLength={255}
                placeholder="Enter your email"
                aria-label="Email address"
                className={`min-w-0 flex-1 rounded-md border px-4 py-2.5 text-[14px] focus:outline-none ${cls.input}`}
              />
              <button
                type="submit"
                disabled={nlState === "sending"}
                className={`shrink-0 rounded-md px-5 py-2.5 text-[14px] font-medium transition-all ${cls.subscribe}`}
              >
                {nlState === "sending" ? "Subscribing…" : "Subscribe"}
              </button>
            </form>
            {nlMsg && (
              <p role="status" className={`mt-2 text-[13px] ${nlState === "error" ? "text-destructive" : halloweenOn ? "text-hw-fog/90" : "text-foreground/80"}`}>
                {nlMsg}
              </p>
            )}

            <p className={`mt-3 max-w-md text-[12px] leading-relaxed ${cls.muted}`}>
              By subscribing you agree to our{" "}
              <Link to="/privacy" className="underline underline-offset-2 hover:opacity-80">
                Privacy Policy
              </Link>{" "}
              and consent to receive updates from Party Planet.
            </p>
          </div>

          {/* Shop */}
          <nav aria-label="Shop" className="lg:col-span-2">
            <h3 className={`text-[14px] font-bold ${cls.heading}`}>Shop</h3>
            <ul className="mt-4 space-y-2.5 text-[14px]">
              {SHOP.map((item) => (
                <li key={item.label}>
                  <Link to={item.href} className={cls.link}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Help */}
          <nav aria-label="Help" className="lg:col-span-2">
            <h3 className={`text-[14px] font-bold ${cls.heading}`}>Help</h3>
            <ul className="mt-4 space-y-2.5 text-[14px]">
              {HELP.map((item) => (
                <li key={item.label}>
                  <Link to={item.href} className={cls.link}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Follow us */}
          <div className="lg:col-span-3">
            <h3 className={`text-[14px] font-bold ${cls.heading}`}>Follow us</h3>
            <ul className="mt-4 flex flex-wrap gap-3 sm:flex-col sm:gap-2.5">
              {SOCIALS.map(({ Icon, label, href }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={label}
                    className={`group inline-flex items-center gap-3 rounded-full border px-3.5 py-2 text-[13px] transition-colors sm:rounded-none sm:border-0 sm:bg-transparent sm:px-0 sm:py-0 ${cls.socialPill}`}
                  >
                    <span className="grid h-5 w-5 place-items-center">
                      <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
                    </span>
                    <span className="hover:underline underline-offset-4">{label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* ── Local services ── */}
        <nav aria-label="Local services" className={`mt-10 border-t pt-6 ${cls.ruleSoft}`}>
          <h3 className={`text-[14px] font-bold ${cls.heading}`}>Serving Brandon & Tampa</h3>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-[14px]">
            {LOCAL.map((item) => (
              <li key={item.label}>
                <Link to={item.href} className={cls.link}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* ── Visit our store ── */}
        <section aria-label="Visit our store" className={`mt-10 border-t pt-6 ${cls.ruleSoft}`}>
          <h3 className={`text-[14px] font-bold ${cls.heading}`}>Visit our store</h3>
          <div className="mt-3 grid gap-4 text-[14px] sm:grid-cols-3">
            <div className="flex items-start gap-2.5">
              <MapPin className={`mt-0.5 h-4 w-4 shrink-0 ${cls.icon}`} aria-hidden="true" />
              <span className={halloweenOn ? "text-hw-ghost/85" : "text-foreground/80"}>
                939 Oakfield Dr, Brandon, FL 33511
                <a
                  href={DIRECTIONS_URL}
                  target="_blank"
                  rel="noreferrer"
                  className={`mt-0.5 block text-[13px] underline underline-offset-4 ${cls.link}`}
                >
                  Get directions
                </a>
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <Phone className={`mt-0.5 h-4 w-4 shrink-0 ${cls.icon}`} aria-hidden="true" />
              <span className={halloweenOn ? "text-hw-ghost/85" : "text-foreground/80"}>
                <a href="tel:+18133247325" className={`underline-offset-4 ${cls.link}`}>
                  (813) 324-7325
                </a>
                <span className="mt-0.5 block text-[13px]">Call us for balloon orders</span>
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <Clock className={`mt-0.5 h-4 w-4 shrink-0 ${cls.icon}`} aria-hidden="true" />
              <span className={halloweenOn ? "text-hw-ghost/85" : "text-foreground/80"}>
                Mon – Sat 10 AM – 7 PM
                <span className="mt-0.5 block text-[13px]">Sun 11 AM – 4 PM</span>
              </span>
            </div>
          </div>
        </section>

        {/* ── Bottom bar ── */}
        <div className={`mt-12 border-t pt-6 md:mt-16 ${cls.rule}`}>
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row sm:items-center">
            <p className={`text-center text-[13px] sm:text-left ${cls.muted}`}>
              © {CURRENT_YEAR} Party Planet. All rights reserved.
            </p>
            <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[13px] sm:justify-end">
              <li>
                <Link to="/privacy" className={`underline underline-offset-4 ${cls.legal}`}>
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className={`underline underline-offset-4 ${cls.legal}`}>
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/cookies" className={`underline underline-offset-4 ${cls.legal}`}>
                  Cookies Settings
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
    </>
  );
};

export default Footer;
