import SiteLayout from "@/components/layout/SiteLayout";
import PageHero from "@/components/layout/PageHero";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
const FAQS = [
  { q: "How long does shipping take?", a: "Standard shipping is 3–5 business days. Free over $50." },
  { q: "What's your return policy?", a: "Unworn items can be returned within 30 days for a full refund." },
  { q: "Do you ship internationally?", a: "Currently US and Canada. International shipping is on our roadmap." },
  { q: "Can I cancel or change an order?", a: "Yes — within 1 hour of placing the order." },
  { q: "Do you price match?", a: "We price match identical in-stock items from major retailers within 14 days." },
];
const Help = () => {
  useDocumentMeta({ title: "Help & FAQs | Party Planet", jsonLd: { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) } });
  return (
    <SiteLayout>
      <PageHero eyebrow="Help center" title="Frequently asked questions" breadcrumbs={[{ label: "Home", to: "/" }, { label: "Help" }]} />
      <Accordion type="single" collapsible className="max-w-3xl">
        {FAQS.map((f) => (
          <AccordionItem key={f.q} value={f.q}>
            <AccordionTrigger className="text-[14px] font-medium text-left">{f.q}</AccordionTrigger>
            <AccordionContent className="text-[14px] text-muted-foreground leading-relaxed">{f.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </SiteLayout>
  );
};
export default Help;
