import SiteLayout from "@/components/layout/SiteLayout";
import PageHero from "@/components/layout/PageHero";
import { Button } from "@/components/ui/button";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { Mail, Phone, MessageCircle } from "lucide-react";
const Contact = () => {
  useDocumentMeta({ title: "Contact us | Party Planet" });
  return (
    <SiteLayout>
      <PageHero eyebrow="Support" title="We're here to help" description="Most questions answered within one business hour." breadcrumbs={[{ label: "Home", to: "/" }, { label: "Contact" }]} />
      <div className="grid grid-cols-1 md:grid-cols-[1fr_320px] gap-8">
        <form className="space-y-3" onSubmit={(e) => e.preventDefault()}>
          <div className="grid grid-cols-2 gap-3">
            <input placeholder="Your name" className="h-11 rounded-md border border-border bg-card px-3 text-[14px]" />
            <input type="email" placeholder="Email" className="h-11 rounded-md border border-border bg-card px-3 text-[14px]" />
          </div>
          <input placeholder="Subject" className="w-full h-11 rounded-md border border-border bg-card px-3 text-[14px]" />
          <textarea rows={6} placeholder="How can we help?" className="w-full rounded-md border border-border bg-card px-3 py-2 text-[14px]" />
          <Button type="submit" className="h-11">Send message</Button>
        </form>
        <aside className="space-y-3">
          {[{ icon: Mail, title: "Email", value: "hello@partyplanet.com" }, { icon: Phone, title: "Phone", value: "1-800-PARTY-99" }, { icon: MessageCircle, title: "Live chat", value: "9am – 9pm EST" }].map(({ icon: Icon, title, value }) => (
            <div key={title} className="rounded-xl border border-border bg-card p-4 flex items-start gap-3">
              <Icon className="h-4 w-4 text-sage mt-0.5" />
              <div><p className="text-[12px] uppercase tracking-widest text-muted-foreground">{title}</p><p className="text-[14px] text-foreground">{value}</p></div>
            </div>
          ))}
        </aside>
      </div>
    </SiteLayout>
  );
};
export default Contact;
