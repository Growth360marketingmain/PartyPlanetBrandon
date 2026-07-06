#!/usr/bin/env bunx tsx
/**
 * Production smoke tests for partyplanetbrandon.com.
 *
 * Verifies that the storefront responds successfully on the key user-journey
 * routes: home, a product page, cart, and checkout. Also confirms the SPA
 * shell was served (index.html with the app root) and that sitemap/robots
 * are reachable.
 *
 * Usage:
 *   bun run smoke                       # run against https://partyplanetbrandon.com
 *   SMOKE_BASE_URL=https://... bun run smoke
 *   bun run smoke --product=<slug>      # override the product page tested
 *
 * Exits non-zero on the first failure so CI can gate on it.
 */

type Check = {
  name: string;
  path: string;
  expect?: RegExp[];      // substrings/patterns that must appear in the body
  contentType?: RegExp;   // required content-type
  minBytes?: number;      // minimum body size
};

const argv = process.argv.slice(2);
const arg = (flag: string) =>
  argv.find((a) => a.startsWith(`--${flag}=`))?.split("=").slice(1).join("=");

const BASE = (arg("base") ?? process.env.SMOKE_BASE_URL ?? "https://partyplanetbrandon.com").replace(/\/$/, "");
const PRODUCT_SLUG =
  arg("product") ??
  process.env.SMOKE_PRODUCT_SLUG ??
  "lets-glow-crazy-jumbo-happy-birthday-banner-kit-2ct";
const TIMEOUT_MS = Number(process.env.SMOKE_TIMEOUT_MS ?? 20_000);

// The SPA shell always contains <div id="root"> and the built script tag.
const SPA_MARKERS: RegExp[] = [/<div id="root">/, /<\/html>/i];

const checks: Check[] = [
  { name: "home",     path: "/",                              expect: SPA_MARKERS, contentType: /text\/html/ },
  { name: "product",  path: `/product/${PRODUCT_SLUG}`,       expect: SPA_MARKERS, contentType: /text\/html/ },
  { name: "cart",     path: "/cart",                          expect: SPA_MARKERS, contentType: /text\/html/ },
  { name: "checkout", path: "/checkout",                      expect: SPA_MARKERS, contentType: /text\/html/ },
  { name: "robots",   path: "/robots.txt",                    contentType: /text\/plain/, minBytes: 10 },
  { name: "sitemap",  path: "/sitemap.xml",                   expect: [/<urlset/], contentType: /xml/ },
];

async function fetchWithTimeout(url: string): Promise<Response> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, {
      redirect: "follow",
      signal: ctrl.signal,
      headers: { "user-agent": "partyplanet-smoke-test/1.0" },
    });
  } finally {
    clearTimeout(t);
  }
}

async function runCheck(c: Check): Promise<{ ok: boolean; detail: string; ms: number }> {
  const url = `${BASE}${c.path}`;
  const start = Date.now();
  try {
    const res = await fetchWithTimeout(url);
    const ms = Date.now() - start;
    if (!res.ok) return { ok: false, detail: `HTTP ${res.status} ${res.statusText}`, ms };

    const ct = res.headers.get("content-type") ?? "";
    if (c.contentType && !c.contentType.test(ct)) {
      return { ok: false, detail: `unexpected content-type "${ct}"`, ms };
    }

    const body = await res.text();
    if (c.minBytes && body.length < c.minBytes) {
      return { ok: false, detail: `body too small (${body.length} bytes)`, ms };
    }
    for (const re of c.expect ?? []) {
      if (!re.test(body)) return { ok: false, detail: `missing marker ${re}`, ms };
    }
    return { ok: true, detail: `${res.status} ${ct.split(";")[0]} ${body.length}b`, ms };
  } catch (err) {
    return { ok: false, detail: (err as Error).message, ms: Date.now() - start };
  }
}

async function main() {
  console.log(`Smoke testing ${BASE}`);
  console.log(`Product slug: ${PRODUCT_SLUG}\n`);

  let failed = 0;
  for (const c of checks) {
    const r = await runCheck(c);
    const status = r.ok ? "PASS" : "FAIL";
    console.log(`[${status}] ${c.name.padEnd(9)} ${c.path.padEnd(60)} ${r.ms}ms  ${r.detail}`);
    if (!r.ok) failed++;
  }

  console.log(
    `\n${checks.length - failed}/${checks.length} passed` +
      (failed ? ` — ${failed} failed` : ""),
  );
  process.exit(failed ? 1 : 0);
}

main().catch((e) => {
  console.error("Smoke runner crashed:", e);
  process.exit(1);
});