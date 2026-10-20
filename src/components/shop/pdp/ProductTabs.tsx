import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Product } from "@/lib/woo";
import { isLatexBagProduct, isHeliumFilledLatex } from "@/lib/woo";
import SpecTable from "./SpecTable";
import ReviewsSection from "./ReviewsSection";
import RichDescription from "./RichDescription";
import { getKeyBenefits, getProductProfile } from "./derived";
import { isFinalSaleProduct } from "@/lib/checkout/policy-consent";
import { Truck, Store, ShieldCheck, RotateCcw, Check } from "lucide-react";

const triggerCx =
  "relative rounded-none border-0 bg-transparent px-0 pb-4 pt-2 font-display text-[15px] sm:text-[16px] font-medium tracking-[-0.005em] text-foreground/45 shadow-none transition-colors hover:text-foreground/80 data-[state=active]:bg-transparent data-[state=active]:text-foreground data-[state=active]:shadow-none after:absolute after:inset-x-0 after:-bottom-px after:h-[2px] after:bg-sage after:opacity-0 data-[state=active]:after:opacity-100";

export const ProductTabs = ({ product }: { product: Product }) => {
  const benefits = getKeyBenefits(product);
  const profile = getProductProfile(product);
  const isBalloon = profile.kind === "balloon" || profile.kind === "bouquet";
  const isFinalSale = isBalloon || profile.kind === "custom" || isFinalSaleProduct(product);
  const showHeliumNote = isLatexBagProduct(product);
  const showWeightsNote = isHeliumFilledLatex(product);

  const policies = [
    isBalloon
      ? {
          icon: Truck,
          title: "Pickup or local delivery",
          body: "Inflated balloons and bouquets are local pickup only. Flat/uninflated mylar and latex sold by the bag ship nationwide.",
        }
      : {
          icon: Truck,
          title: "Ships nationwide",
          body: "Flat-rate shipping across the US. Most orders go out within 1 business day.",
        },
    {
      icon: Store,
      title: "Free in-store pickup",
      body: "Usually ready in 24 hours at our Brandon, FL shop. We'll text you when it's set.",
    },
    {
      icon: isFinalSale ? ShieldCheck : RotateCcw,
      title: isFinalSale ? "Final sale" : "10-day returns",
      body: isFinalSale
        ? isBalloon
          ? "All balloon sales are final — no returns, refunds, or exchanges."
          : "This item is final sale — no returns, refunds, or exchanges. Costumes, wigs, masks, props, animatronics, fog machines, fog juice, and fake blood can't be returned for health and safety reasons."
        : "Not the right fit? Send it back within 10 days for a full refund.",
    },
  ];

  return (
    <Tabs defaultValue="description" className="w-full">
      <TabsList className="h-auto w-full justify-start gap-8 sm:gap-10 overflow-x-auto rounded-none border-b border-border-subtle bg-transparent p-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <TabsTrigger value="description" className={triggerCx}>Description</TabsTrigger>
        <TabsTrigger value="details" className={triggerCx}>Details</TabsTrigger>
        <TabsTrigger value="shipping" className={triggerCx}>Shipping &amp; returns</TabsTrigger>
        <TabsTrigger value="reviews" className={triggerCx}>
          Reviews ({product.reviewCount})
        </TabsTrigger>
      </TabsList>

      {/* DESCRIPTION */}
      <TabsContent value="description" className="mt-8 focus-visible:outline-none">
        <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr] lg:gap-16">
          <article className="max-w-[68ch]">
            {product.shortDescription && (
              <p className="border-l-2 border-sage/40 pl-4 font-display text-[19px] sm:text-[21px] leading-[1.5] tracking-[-0.012em] text-foreground/90">
                {product.shortDescription}
              </p>
            )}
            {product.description && (
              <div className="mt-7">
                <RichDescription text={product.description} omit={product.shortDescription} />
              </div>
            )}
            {showHeliumNote && (
              <p className="mt-5 rounded-xl border border-sage/25 bg-sage-soft/60 px-4 py-3 text-[14px] leading-[1.6] text-foreground/85">
                <strong className="font-semibold text-foreground">Helium not included.</strong>{" "}
                Latex balloons ship flat in the bag. For inflated balloons ready for pickup, shop our{" "}
                <a href="/shop/bouquets" className="font-semibold text-sage underline underline-offset-2 hover:text-foreground">
                  Balloon Bouquets
                </a>
                .
              </p>
            )}
            {showWeightsNote && (
              <p className="mt-3 text-[14px] leading-[1.6] text-foreground/75">
                <strong className="font-semibold text-foreground">Balloon weights are sold separately.</strong>
              </p>
            )}
          </article>
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-2xl border border-border-subtle bg-card/60 p-5">
              <h4 className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-foreground/60">
                What you'll love
              </h4>
              <ul className="mt-4 space-y-3.5">
                {benefits.map((b) => (
                  <li
                    key={b}
                    className="flex items-start gap-2.5 text-[13.5px] leading-[1.55] text-foreground/80"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sage/12 text-sage ring-1 ring-sage/15">
                      <Check className="h-3 w-3" strokeWidth={2.5} />
                    </span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </TabsContent>

      {/* DETAILS */}
      <TabsContent value="details" className="mt-8 focus-visible:outline-none">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
          <SpecTable product={product} />
          <div className="text-[13.5px] leading-[1.7] text-foreground/70">
            <h4 className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-foreground/70">
              Good to know
            </h4>
            <p className="mt-3">
              Every order is picked, packed, and quality-checked at our Tampa Bay shop. Need something custom or have a question? Text or call <a href="tel:+18133247325" className="font-semibold text-foreground underline-offset-2 hover:underline">(813) 324-7325</a>.
            </p>
            {isBalloon && (
              <p className="mt-3">
                Inflated balloons and bouquets are local pickup only. Flat/uninflated mylar and latex sold by the bag ship nationwide.
              </p>
            )}
          </div>
        </div>
      </TabsContent>

      {/* SHIPPING & RETURNS */}
      <TabsContent value="shipping" className="mt-8 focus-visible:outline-none">
        <div className="grid gap-3 sm:grid-cols-3">
          {policies.map((p) => (
            <div
              key={p.title}
              className="flex flex-col gap-2 rounded-2xl border border-border-subtle bg-card/60 p-4"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sage/10 text-sage ring-1 ring-sage/15">
                <p.icon className="h-4 w-4" strokeWidth={2.25} />
              </span>
              <h5 className="font-display text-[15px] font-medium tracking-[-0.005em] text-foreground">
                {p.title}
              </h5>
              <p className="text-[13px] leading-snug text-foreground/65">{p.body}</p>
            </div>
          ))}
        </div>
      </TabsContent>

      {/* REVIEWS */}
      <TabsContent value="reviews" className="mt-8 focus-visible:outline-none">
        <ReviewsSection product={product} />
      </TabsContent>
    </Tabs>
  );
};

export default ProductTabs;