import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const InfoAccordion = ({ description }: { description: string }) => (
  <Accordion type="single" collapsible defaultValue="description" className="w-full">
    <AccordionItem value="description">
      <AccordionTrigger className="text-[14px] font-semibold">Product description</AccordionTrigger>
      <AccordionContent className="whitespace-pre-line text-[14px] leading-relaxed text-foreground/75">
        {description}
      </AccordionContent>
    </AccordionItem>
    <AccordionItem value="shipping">
      <AccordionTrigger className="text-[14px] font-semibold">Shipping</AccordionTrigger>
      <AccordionContent className="text-[14px] leading-relaxed text-foreground/75">
        Free standard shipping on orders over $50. Same-day local delivery available in select areas.
        Most orders ship within 1 business day. Tracking sent by email.
      </AccordionContent>
    </AccordionItem>
    <AccordionItem value="returns">
      <AccordionTrigger className="text-[14px] font-semibold">Returns & refunds</AccordionTrigger>
      <AccordionContent className="text-[14px] leading-relaxed text-foreground/75">
        30-day no-questions-asked returns on unopened items. Inflated balloons and personalized
        items are final sale. Start a return from your account or contact support.
      </AccordionContent>
    </AccordionItem>
    <AccordionItem value="care">
      <AccordionTrigger className="text-[14px] font-semibold">Care & handling</AccordionTrigger>
      <AccordionContent className="text-[14px] leading-relaxed text-foreground/75">
        Store in a cool, dry place away from direct sunlight. Avoid sharp objects and rough surfaces
        to keep your party essentials looking their best.
      </AccordionContent>
    </AccordionItem>
  </Accordion>
);

export default InfoAccordion;