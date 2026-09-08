import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import Breadcrumbs from "@/components/shop/Breadcrumbs";
import { GUIDES, guideHref } from "@/lib/guides";

const TOPICS = ["Balloons", "Parties", "Costumes"] as const;

const GuidesHub = () => (
  <div className="min-h-dvh w-full bg-background">
    <SEO
      title="Party Planning Guides — Balloons, Costumes & Ideas | Party Planet Brandon"
      description="Free party planning guides from Party Planet Brandon: balloon arch counts, helium float times, costume sizing, birthday checklists, gender reveal and Halloween ideas."
      path="/guides"
      jsonLd={[
        {
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Party planning guides",
          itemListElement: GUIDES.map((g, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: g.title,
            url: `https://partyplanetbrandon.com${guideHref(g.slug)}`,
          })),
        },
        {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "https://partyplanetbrandon.com/" },
            { "@type": "ListItem", position: 2, name: "Guides", item: "https://partyplanetbrandon.com/guides" },
          ],
        },
      ]}
    />
    <Header />
    <main>
      <div className="mx-auto w-full max-w-[1100px] px-3 sm:px-4 md:px-6 pt-5 sm:pt-7 md:pt-9 pb-16">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Guides" }]} />

        <h1 className="mt-3 text-[30px] sm:text-[38px] font-bold tracking-tight text-foreground">
          Party Planning Guides
        </h1>
        <p className="mt-3 max-w-[70ch] text-[15px] leading-relaxed text-foreground/75">
          Everything our team gets asked at the counter in Brandon, written down:
          how many balloons an arch really needs, how long helium lasts in
          Florida heat, how costume sizing works, and how to plan a party
          without a last-minute scramble.
        </p>

        {TOPICS.map((topic) => {
          const items = GUIDES.filter((g) => g.topic === topic);
          if (!items.length) return null;
          return (
            <section key={topic} className="mt-9">
              <h2 className="text-[20px] sm:text-[22px] font-bold text-foreground">{topic}</h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((g) => (
                  <Link
                    key={g.slug}
                    to={guideHref(g.slug)}
                    className="group rounded-2xl border border-border/60 bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-border hover:shadow-lg"
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                      {g.minutes} min read
                    </p>
                    <h3 className="mt-2 text-[17px] font-bold leading-snug text-foreground group-hover:text-primary">
                      {g.title}
                    </h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-foreground/70">{g.blurb}</p>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}

        <div className="mt-12 rounded-2xl border border-border/60 bg-card p-5 sm:p-7">
          <h2 className="text-[20px] sm:text-[22px] font-bold text-foreground">Ready to shop?</h2>
          <ul className="mt-3 grid gap-2 text-[15px] text-foreground/80 sm:grid-cols-2">
            <li><Link to="/shop/balloons" className="text-primary underline underline-offset-2">All balloons</Link></li>
            <li><Link to="/balloon-bouquets-tampa" className="text-primary underline underline-offset-2">Balloon bouquets in Brandon &amp; Tampa</Link></li>
            <li><Link to="/balloon-decor-arches-columns" className="text-primary underline underline-offset-2">Balloon arches, columns &amp; decor</Link></li>
            <li><Link to="/helium-balloon-filling-brandon" className="text-primary underline underline-offset-2">Helium balloon filling in Brandon</Link></li>
            <li><Link to="/halloween-costumes-tampa" className="text-primary underline underline-offset-2">Halloween costumes in Tampa</Link></li>
            <li><Link to="/party-store-brandon-fl" className="text-primary underline underline-offset-2">Our party store in Brandon, FL</Link></li>
          </ul>
        </div>
      </div>
    </main>
    <Footer />
  </div>
);

export default GuidesHub;
