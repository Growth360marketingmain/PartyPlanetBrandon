import { describe, expect, it } from "vitest";
import { ALLOWED_BOTS, BLOCKED_BOTS, isBlockedCrawler, markPublicDataStale, withFreshness } from "./public-fetch";
import * as server from "../../../supabase/functions/_shared/crawlers";

const UA = {
  bytespider: "Mozilla/5.0 (Linux; Android 5.0) AppleWebKit/537.36 (KHTML, like Gecko) Mobile Safari/537.36 (compatible; Bytespider; spider-feedback@bytedance.com)",
  baidu: "Mozilla/5.0 (compatible; Baiduspider-render/2.0; +http://www.baidu.com/search/spider.html)",
  ahrefs: "Mozilla/5.0 (compatible; AhrefsBot/7.0; +http://ahrefs.com/robot/)",
  semrush: "Mozilla/5.0 (compatible; SemrushBot/7~bl; +http://www.semrush.com/bot.html)",
  gptbot: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; GPTBot/1.2; +https://openai.com/gptbot",
  pythonRequests: "python-requests/2.32.3",
  curl: "curl/8.5.0",
  headless: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.0.0 Safari/537.36",
  googlebot: "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
  googlebotRender: "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
  storebot: "Mozilla/5.0 (X11; Linux x86_64; Storebot-Google/1.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  bing: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm) Chrome/131.0.0.0 Safari/537.36",
  facebook: "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
  iphone: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
  android: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
  desktop: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0",
};

const blocked = ["bytespider", "baidu", "ahrefs", "semrush", "gptbot", "pythonRequests", "curl", "headless"] as const;
const allowed = ["googlebot", "googlebotRender", "storebot", "bing", "facebook", "iphone", "android", "desktop"] as const;

describe("automated-traffic filter", () => {
  it.each(blocked)("blocks %s in the browser and on the backend", (k) => {
    expect(isBlockedCrawler(UA[k])).toBe(true);
    expect(server.isBlockedUserAgent(UA[k])).toBe(true);
  });
  it.each(allowed)("lets %s through in the browser and on the backend", (k) => {
    expect(isBlockedCrawler(UA[k])).toBe(false);
    expect(server.isBlockedUserAgent(UA[k])).toBe(false);
  });
  it("backend turns away requests with no browser identity", () => {
    expect(server.isBlockedUserAgent("")).toBe(true);
    expect(server.isBlockedUserAgent(null)).toBe(true);
  });
  it("browser and backend use identical lists", () => {
    expect(ALLOWED_BOTS.source).toBe(server.ALLOWED_BOTS.source);
    expect(BLOCKED_BOTS.source).toBe(server.BLOCKED_BOTS.source);
  });
});

describe("live store updates bypass browser-kept copies", () => {
  it("adds a freshness marker only after an update", () => {
    const url = "https://x.test/functions/v1/products-list?category=latex";
    expect(withFreshness(url)).toBe(url);
    markPublicDataStale(1234);
    expect(withFreshness(url)).toBe(`${url}&_v=1234`);
    expect(withFreshness("https://x.test/functions/v1/search-meta")).toBe("https://x.test/functions/v1/search-meta?_v=1234");
  });
});

describe("scripted requests without browser headers", () => {
  const chrome = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
  const req = (headers: Record<string, string>, method = "GET") =>
    new Request("https://example.test/functions/v1/products-list", { method, headers });

  it("blocks a browser-named script that sends no Origin, Referer or Sec-Fetch-Site", async () => {
    const { isBlockedCrawler } = await import("../../../supabase/functions/_shared/crawlers.ts");
    expect(isBlockedCrawler(req({ "user-agent": chrome }))).toBe(true);
  });

  it("serves shoppers' browsers, which always send Origin", async () => {
    const { isBlockedCrawler } = await import("../../../supabase/functions/_shared/crawlers.ts");
    expect(isBlockedCrawler(req({ "user-agent": chrome, origin: "https://partyplanetbrandon.com" }))).toBe(false);
    expect(isBlockedCrawler(req({ "user-agent": chrome, "sec-fetch-site": "cross-site" }))).toBe(false);
  });

  it("keeps search engines and preflights working without those headers", async () => {
    const { isBlockedCrawler, isScriptedRequest } = await import("../../../supabase/functions/_shared/crawlers.ts");
    expect(isBlockedCrawler(req({ "user-agent": "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)" }))).toBe(false);
    expect(isScriptedRequest(req({ "user-agent": chrome }, "OPTIONS"))).toBe(false);
  });
});

describe("US-only product data", () => {
  const load = async () => {
    const worker = await import("../../../cloudflare/storefront-gate/worker.js");
    const gate = await import("../../../supabase/functions/_shared/storefrontGate.ts");
    return { worker, gate };
  };
  const chrome = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36";
  const req = (headers: Record<string, string>) =>
    new Request("https://x.supabase.co/functions/v1/products-list", { headers });

  it("serves US visitors and turns away other countries", async () => {
    const { worker } = await load();
    expect(worker.allowsVisitor({ country: "US", verifiedBot: false, userAgent: chrome })).toBe(true);
    for (const country of ["CN", "LV", "SG", undefined]) {
      expect(worker.allowsVisitor({ country, verifiedBot: false, userAgent: chrome })).toBe(false);
    }
  });

  it("keeps verified search and social bots working abroad, not ones that only claim the name", async () => {
    const { worker } = await load();
    const googlebot = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
    expect(worker.allowsVisitor({ country: "IE", verifiedBot: true, userAgent: googlebot })).toBe(true);
    expect(worker.allowsVisitor({ country: "CN", verifiedBot: false, userAgent: googlebot })).toBe(false);
    expect(worker.allowsVisitor({ country: "CN", verifiedBot: true, userAgent: "AhrefsBot/7.0" })).toBe(false);
    expect(worker.ALLOWED_BOTS.source).toBe(server.ALLOWED_BOTS.source);
  });

  it("only forwards the public product lookups", async () => {
    const { worker } = await load();
    expect(worker.gatedFunction("/storefront-api/products-list")).toBe("products-list");
    expect(worker.gatedFunction("/storefront-api/create-pending-order")).toBeNull();
    expect(worker.gatedFunction("/shop")).toBeNull();
  });

  it("backend refuses product requests that skipped the country check when enforced", async () => {
    const { gate } = await load();
    expect(await gate.passesStorefrontGate(req({ origin: "https://partyplanetbrandon.com" }), true)).toBe(false);
    expect(await gate.passesStorefrontGate(req({ origin: "https://evil.example" }), true)).toBe(false);
    expect(await gate.passesStorefrontGate(req({ "x-storefront-gate": "wrong-pass" }), true)).toBe(false);
    expect(await gate.passesStorefrontGate(req({ "cf-ipcountry": "US" }), true)).toBe(false);
  });

  it("backend allows direct product requests while the filter is temporarily off", async () => {
    const { gate } = await load();
    expect(gate.ENFORCE_GATE).toBe(false);
    expect(await gate.passesStorefrontGate(req({ origin: "https://partyplanetbrandon.com" }))).toBe(true);
  });

  it("does not trust an Origin that claims to be a preview", async () => {
    const { gate } = await load();
    const preview = "https://id-preview--72b3d269-650a-4100-a3f4-44afbaa14b3c.lovable.app";
    expect(await gate.passesStorefrontGate(req({ origin: preview }), true)).toBe(false);
  });

  it("product lookups bypass Cloudflare while temporarily off, and route via Cloudflare when enabled", async () => {
    const { publicFunctionBase, STOREFRONT_GATE_LIVE, STOREFRONT_GATE_URL } = await import("./public-fetch");
    expect(STOREFRONT_GATE_LIVE).toBe(false);
    expect(publicFunctionBase("products-list")).toContain("/functions/v1/products-list");
    expect(publicFunctionBase("products-list", true)).toBe(`${STOREFRONT_GATE_URL}/products-list`);
    expect(publicFunctionBase("delivery-slots")).toContain("/functions/v1/delivery-slots");
  });
});
