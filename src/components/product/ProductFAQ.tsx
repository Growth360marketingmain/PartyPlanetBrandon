import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { HelpCircle } from "lucide-react";

type Item = { q: string; a: string };

const DEFAULTS: Item[] = [
  {
    q: "How fast will my order ship?",
    a: "Most in-stock orders ship within 1 business day. Standard shipping arrives in 3–5 business days; express options are available at checkout.",
  },
  {
    q: "What is your return policy?",
    a: "Unworn items can be returned within 30 days for a full refund. Costumes must include all original packaging and accessories.",
  },
  {
    q: "How do I find my size?",
    a: "Use the Size Guide link near the variant picker. Sizing is true to standard US fit unless noted on the product page.",
  },
  {
    q: "Are your products eco-friendly?",
    a: "We label products with our leaf icon when they meet our material and packaging standards. Look for it across the catalog.",
  },
];

const ProductFAQ = ({ items = DEFAULTS }: { items?: Item[] }) => (
  <section className="mt-16 max-w-3xl">
    <div className="mb-6 flex items-center gap-3">
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sage-soft text-sage">
        <HelpCircle className="h-4 w-4" />
      </span>
      <div>
        <p className="text-[11px] uppercase tracking-[0.22em] text-sage font-semibold">FAQ</p>
        <h2 className="text-2xl font-bold text-foreground tracking-tight">Frequently asked questions</h2>
      </div>
    </div>
    <Accordion type="single" collapsible className="border-t border-header-border">
      {items.map((item, i) => (
        <AccordionItem key={i} value={`item-${i}`} className="border-b border-header-border">
          <AccordionTrigger className="text-left text-sm font-semibold text-foreground hover:no-underline py-4">
            {item.q}
          </AccordionTrigger>
          <AccordionContent className="text-sm text-foreground/70 leading-relaxed pb-5">
            {item.a}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  </section>
);

export default ProductFAQ;