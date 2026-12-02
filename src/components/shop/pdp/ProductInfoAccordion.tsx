import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import type { Product } from "@/lib/woo";
import { isLatexBagProduct, isHeliumFilledLatex, isMylarBalloon } from "@/lib/woo";
import { isFinalSaleProduct } from "@/lib/checkout/policy-consent";
import SpecTable from "./SpecTable";
import ReviewsSection from "./ReviewsSection";
import RichDescription from "./RichDescription";
import { getProductProfile } from "./derived";

const triggerCx =
  "py-6 text-left text-[20px] font-bold tracking-[-0.02em] text-foreground hover:no-underline sm:text-[22px] [&>svg]:h-5 [&>svg]:w-5 [&>svg]:text-foreground";
const bodyCx = "pb-6 text-[15px] leading-[1.7] text-foreground/80";

/**
 * Minimal Description / Details / Shipping / Returns accordions that sit
 * under the main product section. Thin dividers, no cards. Reviews only
 * appear when the product has real reviews.
 */
export const ProductInfoAccordion = ({
  product,
  summaryShown = false,
}: {
  product: Product;
  /** True when the short summary already appears in the purchase panel. */
  summaryShown?: boolean;
}) => {
  const profile = getProductProfile(product);
  const isBouquet = profile.kind === "bouquet";
  const isBalloon = profile.kind === "balloon" || isBouquet;
  const isLatexBag = isLatexBagProduct(product);
  const isMylar = isMylarBalloon(product);
  const isFinalSale = isBalloon || profile.kind === "custom" || isFinalSaleProduct(product);
  const short = (product.shortDescription ?? "").trim();
  const long = (product.description ?? "").trim();
  // Only repeat the short summary here when the long copy adds nothing new.
  const longAddsMore = !!long && long.replace(short, "").trim().length > 40;
  const showShort = !!short && (!summaryShown || !longAddsMore);
  const hasDescription = !!(short || long);
  const reviews = product.reviews ?? [];
  const hasReviews = product.reviewCount > 0 && reviews.length > 0;

  return (
    <Accordion type="multiple" defaultValue={["description"]} className="">
      <AccordionItem value="description" className="border-border-subtle transition-colors data-[state=open]:border-foreground/80">
        <AccordionTrigger className={triggerCx}>Description</AccordionTrigger>
        <AccordionContent className={bodyCx}>
          <div className="max-w-[72ch]">
            {hasDescription ? (
              <>
                {showShort && <p>{short}</p>}
                {longAddsMore && (
                  <div className={showShort ? "mt-4" : ""}>
                    <RichDescription text={long} omit={short} />
                  </div>
                )}
              </>
            ) : (
              <p className="text-muted-foreground">No description has been added for this product yet.</p>
            )}
            {isLatexBag && (
              <p className="mt-4">
                <strong className="font-semibold text-foreground">Helium not included.</strong> Latex balloons
                ship flat in the bag. For inflated balloons ready for pickup, shop our{" "}
                <a href="/shop/bouquets" className="font-medium text-foreground underline underline-offset-4">
                  Balloon Bouquets
                </a>
                .
              </p>
            )}
            {isHeliumFilledLatex(product) && (
              <p className="mt-3">
                <strong className="font-semibold text-foreground">Balloon weights are sold separately.</strong>
              </p>
            )}
          </div>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="details" className="border-border-subtle transition-colors data-[state=open]:border-foreground/80">
        <AccordionTrigger className={triggerCx}>Product details</AccordionTrigger>
        <AccordionContent className={bodyCx}>
          <div className="max-w-[640px]">
            <SpecTable product={product} />
            <p className="mt-4 text-[14px] text-muted-foreground">
              Questions about this item? Call or text{" "}
              <a href="tel:+18133247325" className="font-medium text-foreground underline-offset-4 hover:underline">
                (813) 324-7325
              </a>
              .
            </p>
          </div>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="shipping" className="border-border-subtle transition-colors data-[state=open]:border-foreground/80">
        <AccordionTrigger className={triggerCx}>Shipping &amp; delivery</AccordionTrigger>
        <AccordionContent className={bodyCx}>
          <ul className="max-w-[72ch] space-y-3">
            {isBouquet ? (
              <>
                <li>
                  <strong className="font-semibold text-foreground">Scheduled local delivery</strong> from our
                  Brandon shop. Choose a date and time window at checkout; the delivery price is based on the
                  driving distance to your full address.
                </li>
                <li>Bouquets are delivered fully inflated and are not shipped.</li>
              </>
            ) : isMylar ? (
              <>
                <li>
                  <strong className="font-semibold text-foreground">Flat (uninflated)</strong> balloons ship
                  nationwide or can be picked up in store.
                </li>
                <li>
                  <strong className="font-semibold text-foreground">Inflated</strong> balloons are local pickup
                  only. Local delivery is available for assembled bouquets only.
                </li>
              </>
            ) : isLatexBag ? (
              <li>
                Our latex balloons are high-grade, professional-quality balloons sold by the bag. Latex balloons
                are available for shipping or local pickup only. Local delivery is not available for latex
                balloon products.
              </li>
            ) : profile.fulfillment.tone === "pickup" ? (
              <li>This item is available for in-store pickup.</li>
            ) : (
              <li>Flat-rate shipping across the US. Most orders go out within 1 business day.</li>
            )}
            <li>
              <strong className="font-semibold text-foreground">Free in-store pickup</strong> at 939 Oakfield
              Dr, Brandon, FL 33511, usually ready within 24 hours. We'll let you know when it's ready.
            </li>
          </ul>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="returns" className="border-border-subtle transition-colors data-[state=open]:border-foreground/80">
        <AccordionTrigger className={triggerCx}>Returns &amp; policies</AccordionTrigger>
        <AccordionContent className={bodyCx}>
          <p className="max-w-[72ch]">
            {isFinalSale
              ? isBalloon
                ? "All balloon sales are final: no returns, refunds or exchanges."
                : "This item is final sale: no returns, refunds or exchanges. Costumes, wigs, masks, props, animatronics, fog machines, fog juice and fake blood can't be returned for health and safety reasons."
              : "Not the right fit? Send it back within 10 days for a full refund."}
          </p>
        </AccordionContent>
      </AccordionItem>

      {hasReviews && (
        <AccordionItem value="reviews" id="reviews" className="border-border-subtle transition-colors data-[state=open]:border-foreground/80">
          <AccordionTrigger className={triggerCx}>Reviews ({product.reviewCount})</AccordionTrigger>
          <AccordionContent className={bodyCx}>
            <ReviewsSection product={product} />
          </AccordionContent>
        </AccordionItem>
      )}
    </Accordion>
  );
};

export default ProductInfoAccordion;
