import { createClient } from "npm:@supabase/supabase-js@2";
const LETTER_BOUQUET = /^#(\d+)\s+(Floor\s+)?Bouquet\s+([A-Z])\.?$/i;
function displayName(n: string): string {
  const m = (n ?? "").trim().match(LETTER_BOUQUET);
  if (!m) return (n ?? "").trim();
  return `${m[2] ? "Floor Balloon Bouquet" : "Balloon Bouquet"} – Style ${m[3].toUpperCase()} (#${m[1]})`;
}

// Public Google Merchant Center RSS 2.0 feed of in-stock, photographed, priced products.
const ORIGIN = "https://partyplanetbrandon.com";
const BRANDS = ["Anagram", "Qualatex", "Betallic", "Sempertex", "Tuftex", "Gemar", "Amscan", "Rubie's", "Rubies", "Disguise", "Unique", "Beistle", "Hallmark", "Creative Converting", "Northstar", "Convergram", "Grabo", "Fun World", "California Costumes", "Leg Avenue", "Forum Novelties"];

const esc = (s: string) => s.replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" }[c]!));
const strip = (h: string | null) => (h ?? "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();

function brandOf(name: string, brand: string | null): string {
  if (brand?.trim()) return brand.trim();
  const n = name.toLowerCase();
  const hit = BRANDS.find((b) => new RegExp(`\\b${b.toLowerCase().replace(/'/g, "'?")}\\b`).test(n));
  return hit ? (hit === "Rubies" ? "Rubie's" : hit) : "Party Planet Brandon";
}

function googleCategory(text: string): string {
  const t = text.toLowerCase();
  if (/balloon|bouquet/.test(t)) return "Arts & Entertainment > Party & Celebration > Party Supplies > Balloons";
  if (/costume|wig|mask/.test(t)) return "Apparel & Accessories > Costumes & Accessories";
  if (/plate|napkin|cup|tableware|cutlery|table cover/.test(t)) return "Arts & Entertainment > Party & Celebration > Party Supplies > Disposable Party Tableware";
  return "Arts & Entertainment > Party & Celebration > Party Supplies";
}

Deno.serve(async () => {
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const items: string[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await sb
      .from("storefront_products")
      .select("woo_id,sku,name,slug,price,short_description,main_image_url,stock_status,brand,clean_brand,category_names")
      .eq("status", "publish")
      .in("catalog_visibility", ["visible", "catalog"])
      .eq("stock_status", "instock")
      .not("main_image_url", "is", null)
      .gt("price", 0)
      .order("woo_id")
      .range(from, from + 999);
    if (error) { console.error("merchant feed", error.message); return new Response("feed temporarily unavailable", { status: 500 }); }
    for (const p of data ?? []) {
      if (!p.slug || !p.name) continue;
      const cats = (p.category_names ?? []).join(" ");
      const desc = strip(p.short_description) || `${p.name} from Party Planet Brandon in Brandon, FL.`;
      items.push(`<item>
<g:id>woo-${p.woo_id}</g:id>
<g:title>${esc(displayName(p.name).slice(0, 150))}</g:title>
<g:description>${esc(desc.slice(0, 4900))}</g:description>
<g:link>${ORIGIN}/product/${esc(p.slug)}</g:link>
<g:image_link>${esc(p.main_image_url)}</g:image_link>
<g:availability>in_stock</g:availability>
<g:price>${Number(p.price).toFixed(2)} USD</g:price>
<g:brand>${esc(brandOf(p.name, p.clean_brand ?? p.brand))}</g:brand>
<g:condition>new</g:condition>
<g:identifier_exists>no</g:identifier_exists>
${p.sku ? `<g:mpn>${esc(p.sku)}</g:mpn>` : ""}
<g:google_product_category>${esc(googleCategory(`${cats} ${p.name}`))}</g:google_product_category>
${cats ? `<g:product_type>${esc((p.category_names ?? [])[0])}</g:product_type>` : ""}
</item>`);
    }
    if (!data || data.length < 1000) break;
  }
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel>
<title>Party Planet Brandon</title><link>${ORIGIN}</link><description>Party supplies, balloons and costumes in Brandon, FL</description>
${items.join("\n")}
</channel></rss>`;
  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600, s-maxage=21600" },
  });
});
