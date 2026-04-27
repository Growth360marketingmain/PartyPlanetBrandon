import SiteLayout from "@/components/layout/SiteLayout";
import PageHero from "@/components/layout/PageHero";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";

const About = () => {
  useDocumentMeta({
    title: "About Party Planet | Our story",
    description: "Party Planet is on a mission to make every celebration unforgettable. Learn our story, values, and team.",
  });
  return (
    <SiteLayout>
      <PageHero
        eyebrow="Our story"
        title="Built for the moments that matter"
        description="Twenty years of helping families, friends, and communities mark life's big and small celebrations."
        breadcrumbs={[{ label: "Home", to: "/" }, { label: "About" }]}
      />
      <div className="prose max-w-3xl text-[15px] text-foreground/80 leading-relaxed space-y-5">
        <p>Party Planet started in a single storefront and now serves customers across the country with a curated catalog of 13,000+ costumes, balloons, decorations, and party essentials.</p>
        <p>We obsess over three things: <strong>quality</strong> (every product passes a real-world wear test), <strong>service</strong> (a real human answers your email), and <strong>delight</strong> (because confetti should feel like magic, not landfill).</p>
        <h2 className="text-xl font-semibold text-foreground mt-8">Our values</h2>
        <ul className="list-disc pl-6 space-y-2">
          <li><strong>Inclusive sizing</strong> across costumes, from toddler to 4X.</li>
          <li><strong>Sustainable defaults</strong> — recycled packaging, biodegradable confetti where possible.</li>
          <li><strong>Local-first delivery</strong> with same-day options in select markets.</li>
        </ul>
      </div>
    </SiteLayout>
  );
};

export default About;
