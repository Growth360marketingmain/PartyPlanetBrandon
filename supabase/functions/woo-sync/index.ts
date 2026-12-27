import { createClient } from "npm:@supabase/supabase-js@2";
import { loadDictionaries, normalizeProductWithDict, type Dictionaries } from "../_shared/normalizer_v2.ts";
import { deriveBirthdayCategories } from "../_shared/birthdayCharacterKeywords.ts";
import { deriveMylarTierSlug, deriveShapeLeafSlugs } from "../_shared/mylarTierRules.ts";

// Columns the normalizer owns on products, and a value comparison that treats
// null and undefined as the same "nothing set" state.
const NORMALIZED_FIELDS = [
  "sku", "brand", "product_type_norm", "color_family", "color_exact", "size_norm",
  "size_group", "pack_count", "material", "theme", "character_name", "license",
  "occasion", "holiday", "audience_gender", "age_group", "balloon_type",
  "inflation_type", "tags_norm",
] as const;
const normCmp = (v: unknown): string =>
  v === null || v === undefined ? "null" : JSON.stringify(v);
const sameNormalizedValues = (
  current: Record<string, unknown>,
  next: Record<string, unknown>,
): boolean => NORMALIZED_FIELDS.every((f) => normCmp(current[f]) === normCmp(next[f]));


function mergeDerived(name: string | null | undefined, categorySlugs: string[]): string[] {
  const set = new Set<string>(deriveBirthdayCategories(name));
  const tier = deriveMylarTierSlug({ name, categorySlugs });
  if (tier) set.add(tier);
  for (const leaf of deriveShapeLeafSlugs({ name, categorySlugs })) set.add(leaf);
  return Array.from(set);
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const normalizeSecret = (value: string | null) => value?.trim() ?? "";

// Fires the parity-check verifier without blocking the sync response.
function triggerParityCheck(source: string) {
  try {
    const url = `${Deno.env.get("SUPABASE_URL")}/functions/v1/parity-check`;
    const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({ source }),
    }).catch((e) => console.warn("[woo-sync] parity-check trigger failed:", (e as Error).message));
  } catch (e) {
    console.warn("[woo-sync] parity-check schedule failed:", (e as Error).message);
  }
}

function getStoreOrigin(raw: string): string | null {
  if (!raw) return null;
  try {
    const u = new URL(raw.startsWith("http") ? raw : `https://${raw}`);
    return `${u.protocol}//${u.host}`;
  } catch {
    return null;
  }
}

function authHeader() {
  const ck = Deno.env.get("WOO_CONSUMER_KEY") ?? "";
  const cs = Deno.env.get("WOO_CONSUMER_SECRET") ?? "";
  if (!ck || !cs) return null;
  return "Basic " + btoa(`${ck}:${cs}`);
}

const GATEWAY_URL = "https://connector-gateway.lovable.dev/woocommerce";

function useGateway(): boolean {
  return !!Deno.env.get("WOOCOMMERCE_API_KEY") && !!Deno.env.get("LOVABLE_API_KEY");
}

function buildWooRequest(
  origin: string,
  resource: string,
  qs: URLSearchParams,
): { url: string; headers: Record<string, string> } {
  if (useGateway()) {
    return {
      url: `${GATEWAY_URL}/${resource}?${qs.toString()}`,
      headers: {
        Authorization: `Bearer ${Deno.env.get("LOVABLE_API_KEY")}`,
        "X-Connection-Api-Key": Deno.env.get("WOOCOMMERCE_API_KEY")!,
        Accept: "application/json",
      },
    };
  }
  const auth = authHeader();
  if (!auth) throw new Error("Missing WooCommerce credentials (connector or WOO_CONSUMER_KEY/SECRET)");
  return {
    url: `${origin}/wp-json/wc/v3/${resource}?${qs.toString()}`,
    headers: { Authorization: auth, Accept: "application/json" },
  };
}

async function fetchWooPaged(
  origin: string,
  resource: "products" | "products/categories",
  perPage = 100,
  filters: Record<string, string> = {},
) {
  const all: any[] = [];
  for (let page = 1; page <= 200; page++) {
    const qs = new URLSearchParams({
      per_page: String(perPage),
      page: String(page),
      ...filters,
    });
    const { url, headers } = buildWooRequest(origin, resource, qs);
    const res = await fetch(url, { headers });
    const contentType = res.headers.get("content-type") ?? "";
    const text = await res.text();
    if (!res.ok) {
      throw new Error(`Woo ${resource} page ${page} ${res.status}: ${text.slice(0, 300)}`);
    }
    if (!contentType.includes("application/json")) {
      throw new Error(`Woo ${resource} page ${page} non-JSON ct=${contentType || "none"}: ${text.slice(0, 300)}`);
    }
    const batch = JSON.parse(text) as any[];
    if (!Array.isArray(batch) || batch.length === 0) break;
    all.push(...batch);
    if (batch.length < perPage) break;
  }
  return all;
}

/**
 * Fetch a single page from WooCommerce. Returns the batch and the total page
 * count from the WP `X-WP-TotalPages` response header so callers can drive
 * pagination without doing a HEAD-style probe.
 */
async function fetchWooSinglePage(
  origin: string,
  resource: "products" | "products/categories",
  page: number,
  perPage: number,
  filters: Record<string, string> = {},
): Promise<{ batch: any[]; totalPages: number; total: number }> {
  const qs = new URLSearchParams({
    per_page: String(perPage),
    page: String(page),
    ...filters,
  });
  const { url, headers } = buildWooRequest(origin, resource, qs);
  // Retry transient upstream failures (503 / 502 / 504) with backoff so a
  // brief WooCommerce hiccup mid-pagination doesn't abort the whole sync.
  const TRANSIENT = new Set([502, 503, 504]);
  // Hard client-side deadline per upstream request. Without this a slow Woo
  // origin can hang a single page fetch until the whole edge invocation is
  // killed (504), which is what made the cron cycle stall repeatedly.
  const REQUEST_TIMEOUT_MS = 20_000;
  let res: Response;
  let text = "";
  let contentType = "";
  let lastStatus = 0;
  const maxAttempts = 4;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      res = await fetch(url, { headers, signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
    } catch (e) {
      if (attempt === maxAttempts) throw e;
      await new Promise((r) => setTimeout(r, attempt * 750));
      continue;
    }
    contentType = res.headers.get("content-type") ?? "";
    text = await res.text();
    lastStatus = res.status;
    if (res.ok) break;
    if (!TRANSIENT.has(res.status) || attempt === maxAttempts) {
      throw new Error(`Woo ${resource} page ${page} ${res.status}: ${text.slice(0, 300)}`);
    }
    console.warn(
      `[woo-sync] transient ${res.status} on ${resource} page ${page}, retry ${attempt}/${maxAttempts - 1}`,
    );
    await new Promise((r) => setTimeout(r, attempt * 750));
  }
  res = res!;
  if (!contentType.includes("application/json")) {
    throw new Error(`Woo ${resource} page ${page} non-JSON ct=${contentType || "none"}: ${text.slice(0, 300)}`);
  }
  const totalPages = Number(res.headers.get("x-wp-totalpages") ?? "0") || 0;
  const total = Number(res.headers.get("x-wp-total") ?? "0") || 0;
  const batch = JSON.parse(text) as any[];
  return { batch: Array.isArray(batch) ? batch : [], totalPages, total };
}

function buildCategoryAncestry(cats: any[]) {
  const byId = new Map<number, any>();
  for (const c of cats) byId.set(c.id, c);
  const climb = (id: number) => {
    const chain: any[] = [];
    const seen = new Set<number>();
    let curId = byId.get(id)?.parent ?? 0;
    while (curId && !seen.has(curId)) {
      const p = byId.get(curId);
      if (!p) break;
      chain.unshift(p);
      seen.add(curId);
      curId = p.parent ?? 0;
    }
    return chain;
  };
  return cats.map((c) => {
    const ancestors = climb(c.id);
    return {
      id: c.id,
      name: c.name,
      slug: c.slug,
      parent_id: c.parent || null,
      description: c.description ?? null,
      image_url: c.image?.src ?? null,
      menu_order: c.menu_order ?? 0,
      ancestor_ids: ancestors.map((a) => a.id),
      ancestor_slugs: ancestors.map((a) => a.slug),
      ancestor_names: ancestors.map((a) => a.name),
      depth: ancestors.length,
    };
  });
}

function flatten<T>(arr: T[][]): T[] {
  return ([] as T[]).concat(...arr);
}

async function fetchVariations(origin: string, productId: number): Promise<any[]> {
  const all: any[] = [];
  for (let page = 1; page <= 10; page++) {
    const qs = new URLSearchParams({ per_page: "100", page: String(page) });
    const { url, headers } = buildWooRequest(origin, `products/${productId}/variations`, qs);
    const res = await fetch(url, { headers, signal: AbortSignal.timeout(20_000) });
    const contentType = res.headers.get("content-type") ?? "";
    const text = await res.text();
    if (!res.ok) throw new Error(`Woo variations ${productId} page ${page} ${res.status}: ${text.slice(0, 300)}`);
    if (!contentType.includes("application/json")) {
      throw new Error(`Woo variations ${productId} page ${page} non-JSON ct=${contentType || "none"}: ${text.slice(0, 300)}`);
    }
    const batch = JSON.parse(text) as any[];
    if (!Array.isArray(batch) || batch.length === 0) break;
    all.push(...batch);
    if (batch.length < 100) break;
  }
  return all;
}

/**
 * Run `fn` over `items` with at most `concurrency` in flight at once. Used to
 * parallelize per-product variation fetches without unbounded fan-out (which
 * can hammer Woo and blow the 150s edge-function budget).
 */
async function mapLimit<T, R>(
  items: T[],
  concurrency: number,
  fn: (item: T, index: number) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let cursor = 0;
  const workers = new Array(Math.min(concurrency, items.length)).fill(0).map(async () => {
    while (true) {
      const i = cursor++;
      if (i >= items.length) return;
      results[i] = await fn(items[i], i);
    }
  });
  await Promise.all(workers);
  return results;
}

type ProductRow = Record<string, unknown> & { woo_id: number; slug?: string | null };

function isDuplicateSlugError(error: { code?: string; message?: string } | null | undefined): boolean {
  const message = error?.message ?? "";
  return error?.code === "23505" || message.includes("products_slug_key") || message.includes("duplicate key value");
}

function buildLegacySlug(slug: string | null | undefined, owner: string | number | null | undefined, attempt: number): string {
  const base = String(slug || "product")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "product";
  const suffix = owner ? `legacy-${owner}` : `legacy-${crypto.randomUUID().slice(0, 8)}`;
  return attempt === 0 ? `${base}-${suffix}` : `${base}-${suffix}-${attempt + 1}`;
}

function dedupeProductRows(rows: ProductRow[]): ProductRow[] {
  const byWooId = new Map<number, ProductRow>();
  for (const row of rows) byWooId.set(row.woo_id, row);

  const usedSlugs = new Map<string, number>();
  for (const row of byWooId.values()) {
    const slug = typeof row.slug === "string" ? row.slug.trim() : "";
    if (!slug) continue;
    const owner = usedSlugs.get(slug);
    if (owner == null || owner === row.woo_id) {
      usedSlugs.set(slug, row.woo_id);
      continue;
    }

    const nextSlug = buildLegacySlug(slug, row.woo_id, 0);
    console.warn(
      `[woo-sync] duplicate incoming product slug "${slug}" for woo_id=${row.woo_id}; using "${nextSlug}"`,
    );
    row.slug = nextSlug;
    usedSlugs.set(nextSlug, row.woo_id);
  }
  return Array.from(byWooId.values());
}

async function moveExistingSlugAside(supabase: any, existing: any, label: string): Promise<void> {
  for (let attempt = 0; attempt < 8; attempt++) {
    const nextSlug = buildLegacySlug(existing.slug, existing.woo_id ?? existing.id, attempt);
    const { error } = await supabase
      .from("products")
      .update({ slug: nextSlug })
      .eq("id", existing.id);

    if (!error) {
      console.warn(
        `[woo-sync] resolved product slug collision (${label}): moved local woo_id=${existing.woo_id ?? "none"} from "${existing.slug}" to "${nextSlug}"`,
      );
      return;
    }
    if (!isDuplicateSlugError(error)) {
      throw new Error(`product slug reconciliation (${label}): ${error.message}`);
    }
  }
  throw new Error(`product slug reconciliation (${label}): could not move duplicate slug "${existing.slug}"`);
}

const SLUG_LOOKUP_CHUNK = 25;

async function lookupSlugOwners(
  supabase: any,
  slugChunk: string[],
  label: string,
): Promise<any[]> {
  let lastMessage = "unknown error";
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const { data, error } = await supabase
        .from("products")
        .select("id,woo_id,slug")
        .in("slug", slugChunk);
      if (!error) return data ?? [];
      lastMessage = error.message ?? String(error);
    } catch (e) {
      // Transport-level failures (Deno fetch "error sending request") surface
      // as thrown TypeErrors rather than a PostgREST error object.
      lastMessage = (e as Error).message ?? String(e);
    }
    await new Promise((r) => setTimeout(r, 250 * Math.pow(2, attempt)));
  }
  throw new Error(`product slug lookup (${label}): ${lastMessage}`);
}

async function reconcileProductSlugs(supabase: any, rows: ProductRow[], label: string): Promise<void> {
  const slugOwners = new Map<string, Set<number>>();
  for (const row of rows) {
    const slug = typeof row.slug === "string" ? row.slug.trim() : "";
    if (!slug) continue;
    if (!slugOwners.has(slug)) slugOwners.set(slug, new Set());
    slugOwners.get(slug)!.add(row.woo_id);
  }
  const slugs = Array.from(slugOwners.keys());
  if (slugs.length === 0) return;

  const existingRows: any[] = [];
  for (let i = 0; i < slugs.length; i += SLUG_LOOKUP_CHUNK) {
    const chunk = slugs.slice(i, i + SLUG_LOOKUP_CHUNK);
    existingRows.push(...(await lookupSlugOwners(supabase, chunk, label)));
  }

  for (const existing of existingRows) {
    const owners = slugOwners.get(existing.slug);
    if (!owners || owners.has(Number(existing.woo_id))) continue;
    await moveExistingSlugAside(supabase, existing, label);
  }
}


async function upsertProductsWithSlugReconciliation(
  supabase: any,
  rows: ProductRow[],
  label: string,
): Promise<Set<number>> {
  // Deterministic row order reduces lock-ordering deadlocks with concurrent writers.
  const productRows = dedupeProductRows(rows).sort((a, b) => a.woo_id - b.woo_id);
  await reconcileProductSlugs(supabase, productRows, label);

  let error: any = null;
  for (let attempt = 0; attempt < 4; attempt++) {
    ({ error } = await supabase
      .from("products")
      .upsert(productRows, { onConflict: "woo_id" }));
    const transient = error && (error.code === "40P01" || error.code === "40001" ||
      /deadlock|could not serialize/i.test(error.message ?? ""));
    if (!transient) break;
    console.warn(`[woo-sync] product upsert (${label}) deadlock, retry ${attempt + 1}`);
    await new Promise((r) => setTimeout(r, 250 * 2 ** attempt + Math.random() * 200));
  }
  if (!error) return new Set(productRows.map((row) => row.woo_id));
  if (!isDuplicateSlugError(error)) throw new Error(`product upsert (${label}): ${error.message}`);

  console.warn(`[woo-sync] bulk product upsert hit slug collision (${label}); retrying row-by-row`);
  const syncedWooIds = new Set<number>();
  for (const row of productRows) {
    try {
      await reconcileProductSlugs(supabase, [row], label);
      const { error: rowErr } = await supabase
        .from("products")
        .upsert(row, { onConflict: "woo_id" });
      if (rowErr) throw rowErr;
      syncedWooIds.add(row.woo_id);
    } catch (rowError) {
      console.warn(
        `[woo-sync] skipped product woo_id=${row.woo_id} (${label}) after slug reconciliation failed:`,
        (rowError as Error).message,
      );
    }
  }
  return syncedWooIds;
}

/**
 * Enrich a batch of Woo product rows with their variations (bounded
 * concurrency), upsert into `products`, then refresh the `product_variations`
 * cache for that batch. Returns `{ productsSynced, variationsSynced }`.
 *
 * Used by both `kind=products` (full paginated cycle) and
 * `kind=modified-since` (fast incremental catch-up) so behavior stays in sync.
 */
async function processProductsBatch(
  supabase: any,
  origin: string,
  batch: any[],
  catById: Map<number, any>,
  dict: Dictionaries,
  label: string,
): Promise<{ productsSynced: number; variationsSynced: number }> {
  if (batch.length === 0) return { productsSynced: 0, variationsSynced: 0 };

  const enriched = await mapLimit(batch, 5, async (p) => {
    let variations: any[] | undefined;
    if (p.type === "variable") {
      try {
        variations = await fetchVariations(origin, p.id);
      } catch (e) {
        console.warn(`[woo-sync] variations fetch failed for ${p.id}:`, (e as Error).message);
      }
    }
    return { row: mapProduct(p, catById, dict, variations), variations: variations ?? [] };
  });

  const productRows = enriched.map((e) => e.row as ProductRow);
  const syncedWooIds = await upsertProductsWithSlugReconciliation(supabase, productRows, label);
  const syncedEnriched = enriched.filter((e) => syncedWooIds.has(e.row.woo_id));

  let variationsSynced = 0;
  try {
    const wooIdsWithVars = syncedEnriched
      .filter((e) => e.variations.length > 0)
      .map((e) => e.row.woo_id);
    const productIdMap = new Map<number, string>();
    if (wooIdsWithVars.length > 0) {
      const { data: pIds } = await supabase
        .from("products")
        .select("id, woo_id")
        .in("woo_id", wooIdsWithVars);
      for (const r of pIds ?? []) productIdMap.set(r.woo_id as number, r.id as string);
    }
    const num = (v: unknown) => {
      const n = typeof v === "string" ? Number(v) : (typeof v === "number" ? v : NaN);
      return Number.isFinite(n) ? n : null;
    };
    const variationRows: any[] = [];
    const wooParentIds: number[] = [];
    for (const { row, variations } of syncedEnriched) {
      if (!variations || variations.length === 0) continue;
      wooParentIds.push(row.woo_id);
      const productId = productIdMap.get(row.woo_id) ?? null;
      variations.forEach((v: any, idx: number) => {
        const img = Array.isArray(v.image) ? v.image[0] : v.image;
        variationRows.push({
          woo_variation_id: v.id,
          woo_product_id: row.woo_id,
          product_id: productId,
          sku: v.sku ?? null,
          regular_price: num(v.regular_price),
          sale_price: num(v.sale_price),
          price: num(v.price),
          on_sale: !!v.on_sale,
          stock_status: v.stock_status ?? null,
          stock_quantity: typeof v.stock_quantity === "number" ? v.stock_quantity : null,
          manage_stock: !!v.manage_stock,
          attributes: Array.isArray(v.attributes) ? v.attributes : [],
          image_url: img?.src ?? null,
          image_alt: img?.alt ?? null,
          position: typeof v.menu_order === "number" ? v.menu_order : idx,
          status: v.status ?? "publish",
          date_modified: v.date_modified_gmt
            ? new Date(`${v.date_modified_gmt}Z`).toISOString()
            : (v.date_modified ? new Date(v.date_modified).toISOString() : null),
          full_payload: v,
        });
      });
    }
    if (wooParentIds.length > 0) {
      const currentSet = new Set<number>(
        variationRows.map((v) => Number(v.woo_variation_id)),
      );
      const { data: existingRows } = await supabase
        .from("product_variations")
        .select("woo_variation_id")
        .in("woo_product_id", wooParentIds);
      const staleIds = (existingRows ?? [])
        .map((r: any) => Number(r.woo_variation_id))
        .filter((id: number) => !currentSet.has(id));
      if (staleIds.length > 0) {
        await supabase.from("product_variations").delete().in("woo_variation_id", staleIds);
      }
    }
    if (variationRows.length > 0) {
      const { error: vErr } = await supabase
        .from("product_variations")
        .upsert(variationRows, { onConflict: "woo_variation_id" });
      if (vErr) {
        console.warn(`[woo-sync] variation upsert (${label}): ${vErr.message}`);
      } else {
        variationsSynced = variationRows.length;
      }
    }
  } catch (e) {
    console.warn(`[woo-sync] variation sync error (${label}):`, (e as Error).message);
  }

  return { productsSynced: syncedWooIds.size, variationsSynced };
}

function deriveFromVariations(variations: any[]) {
  const prices: number[] = [];
  const regulars: number[] = [];
  const sales: number[] = [];
  let anyInStock = false;
  let anyOnSale = false;
  for (const v of variations) {
    const price = Number(v.price);
    const reg = Number(v.regular_price);
    const sale = Number(v.sale_price);
    if (Number.isFinite(price) && price > 0) prices.push(price);
    if (Number.isFinite(reg) && reg > 0) regulars.push(reg);
    if (Number.isFinite(sale) && sale > 0) sales.push(sale);
    if (v.stock_status === "instock") anyInStock = true;
    if (v.on_sale) anyOnSale = true;
  }
  return {
    minPrice: prices.length ? Math.min(...prices) : null,
    maxPrice: prices.length ? Math.max(...prices) : null,
    minRegular: regulars.length ? Math.min(...regulars) : null,
    minSale: sales.length ? Math.min(...sales) : null,
    inStock: anyInStock,
    onSale: anyOnSale,
  };
}

function mapProduct(p: any, catById: Map<number, any>, dict: Dictionaries, variations?: any[]) {
  const cats = Array.isArray(p.categories) ? p.categories : [];
  const category_ids: number[] = cats.map((c: any) => c.id);
  const category_slugs: string[] = cats.map((c: any) => c.slug);
  const category_names: string[] = cats.map((c: any) => c.name);
  // primary = deepest category by depth in tree
  let primary = cats[0];
  let primaryDepth = -1;
  const paths: string[] = [];
  for (const c of cats) {
    const meta = catById.get(c.id);
    const ancestors: any[] = meta?.ancestor_slugs ?? [];
    const path = [...ancestors, c.slug].join("/");
    paths.push(path);
    const depth = ancestors.length;
    if (depth > primaryDepth) {
      primaryDepth = depth;
      primary = c;
    }
  }
  const img = Array.isArray(p.images) ? p.images[0] : null;
  const num = (v: unknown) => {
    const n = typeof v === "string" ? Number(v) : (typeof v === "number" ? v : NaN);
    return Number.isFinite(n) ? n : null;
  };
  const norm = normalizeProductWithDict(p, category_slugs, dict);
  let price = num(p.price);
  let regular_price = num(p.regular_price);
  let sale_price = num(p.sale_price);
  let on_sale = !!p.on_sale;
  let stock_status = p.stock_status ?? "instock";
  if (p.type === "variable" && variations && variations.length > 0) {
    const d = deriveFromVariations(variations);
    if (!price || price <= 0) price = d.minPrice;
    if (!regular_price || regular_price <= 0) regular_price = d.minRegular ?? d.minPrice;
    if ((!sale_price || sale_price <= 0) && d.minSale) sale_price = d.minSale;
    if (!p.on_sale) on_sale = d.onSale;
    if (p.stock_status !== "instock" && d.inStock) stock_status = "instock";
  }
  let stock_quantity: number | null =
    typeof p.stock_quantity === "number" ? p.stock_quantity : null;
  let manage_stock = !!p.manage_stock;
  if (p.type === "variable" && variations && variations.length > 0) {
    const sum = variations.reduce((acc, v) => {
      const q = typeof v.stock_quantity === "number" ? v.stock_quantity : null;
      return q != null && v.stock_status !== "outofstock" ? acc + Math.max(0, q) : acc;
    }, 0);
    const anyManaged = variations.some((v) => !!v.manage_stock);
    if (stock_quantity == null && anyManaged) stock_quantity = sum;
    if (anyManaged) manage_stock = true;
  }
  return {
    woo_id: p.id,
    name: p.name,
    slug: p.slug,
    product_type: p.type ?? "simple",
    status: p.status ?? "publish",
    catalog_visibility: p.catalog_visibility ?? "visible",
    stock_status,
    stock_quantity,
    manage_stock,
    backorders: p.backorders ?? null,
    price,
    regular_price,
    sale_price,
    on_sale,
    featured: !!p.featured,
    short_description: p.short_description ?? null,
    main_image_url: img?.src ?? null,
    main_image_alt: img?.alt ?? null,
    category_ids,
    category_slugs,
    category_names,
    category_paths: paths,
    primary_category_id: primary?.id ?? null,
    primary_category_slug: primary?.slug ?? null,
    total_sales: p.total_sales ?? 0,
    date_created: p.date_created_gmt ? `${p.date_created_gmt}Z` : null,
    date_modified: p.date_modified_gmt ? `${p.date_modified_gmt}Z` : null,
    full_payload: p,
    // Normalized attributes (powering filters & search)
    sku: norm.sku,
    brand: norm.brand,
    product_type_norm: norm.product_type_norm,
    color_family: norm.color_family,
    color_exact: norm.color_exact,
    size_norm: norm.size_norm,
    size_group: norm.size_group,
    pack_count: norm.pack_count,
    material: norm.material,
    theme: norm.theme,
    character_name: norm.character_name,
    license: norm.license,
    occasion: norm.occasion,
    holiday: norm.holiday,
    audience_gender: norm.audience_gender,
    age_group: norm.age_group,
    balloon_type: norm.balloon_type,
    inflation_type: norm.inflation_type,
    tags_norm: norm.tags_norm,
    // search_text tsvector handled via SQL after upsert
    derived_category_slugs: [],
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  const url = new URL(req.url);
  const kind = url.searchParams.get("kind") || "products";

  // Hard guard: kind=full is permanently disabled. Use paginated batches.
  if (kind === "full") {
    return json(400, {
      error: "kind=full is disabled. Use kind=categories, kind=products&page=N&per_page=50, or kind=recompute.",
    });
  }
  const pageParam = parseInt(url.searchParams.get("page") || "1", 10);
  const perPageParam = Math.min(
    100,
    Math.max(1, parseInt(url.searchParams.get("per_page") || "20", 10)),
  );

  // Authorization: admins only OR cron secret header
  const cronSecret = normalizeSecret(Deno.env.get("WOO_SYNC_SECRET"));
  const cronSecretV2 = normalizeSecret(Deno.env.get("WOO_SYNC_SECRET_V2"));
  const requestSyncSecret = normalizeSecret(req.headers.get("x-sync-secret"));
  const isCron = !!requestSyncSecret &&
    ((!!cronSecret && requestSyncSecret === cronSecret) ||
      (!!cronSecretV2 && requestSyncSecret === cronSecretV2));
  let triggeredBy: string | null = null;
  // Allow service-role bearer (used by pg_cron / internal triggers)
  const authHeaderRaw = req.headers.get("Authorization") ?? "";
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const isServiceRole =
    !!serviceRoleKey && authHeaderRaw === `Bearer ${serviceRoleKey}`;

  console.log(
    `[woo-sync] auth check kind=${kind} hasSyncSecret=${!!requestSyncSecret} syncSecretLength=${requestSyncSecret.length} envSecretConfigured=${!!cronSecret} envSecretLength=${cronSecret.length} hasAuthorization=${!!authHeaderRaw} isCron=${isCron} isServiceRole=${isServiceRole}`,
  );

  if (!isCron && !isServiceRole) {
    const authH = req.headers.get("Authorization") ?? "";
    if (!authH.startsWith("Bearer ")) {
      console.warn("[woo-sync] unauthorized: missing bearer auth and x-sync-secret did not match");
      return json(401, { error: "Unauthorized" });
    }
    const userClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authH } } },
    );
    const { data: claims, error: cErr } = await userClient.auth.getClaims(
      authH.replace("Bearer ", ""),
    );
    if (cErr || !claims?.claims?.sub) return json(401, { error: "Unauthorized" });
    triggeredBy = claims.claims.sub as string;
    // Admin check via user_roles table (service-role client bypasses RLS).
    // Previously called public.has_role RPC which was moved to the `private`
    // schema and is no longer exposed via PostgREST.
    const { data: roleRow } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", triggeredBy)
      .eq("role", "admin")
      .maybeSingle();
    if (!roleRow) return json(403, { error: "Admins only" });
  }

  const origin = getStoreOrigin(Deno.env.get("WOO_STORE_URL") ?? "") ?? "";
  if (!useGateway() && !origin) return json(500, { error: "WOO_STORE_URL not configured and no connector linked" });

  const startedAt = Date.now();

  try {
    // ===== CATEGORIES BATCH =====
    if (kind === "categories") {
      const t0 = Date.now();
      const rawCats = await fetchWooPaged(origin, "products/categories", 100);
      const catRows = buildCategoryAncestry(rawCats);
      if (catRows.length) {
        const { error: catErr } = await supabase
          .from("woo_categories")
          .upsert(catRows, { onConflict: "id" });
        if (catErr) throw new Error("category upsert: " + catErr.message);
      }
      await supabase.from("sync_jobs").insert({
        kind: "categories",
        status: "success",
        categories_synced: catRows.length,
        last_synced_page: 1,
        total_pages: 1,
        per_page: 100,
      });
      return json(200, {
        ok: true,
        kind,
        categories_synced: catRows.length,
        duration_ms: Date.now() - t0,
      });
    }

    // ===== RECOMPUTE COUNTS =====
    if (kind === "recompute") {
      const { error: rcErr } = await supabase.rpc("recompute_category_counts");
      if (rcErr) throw new Error("recompute: " + rcErr.message);
      return json(200, { ok: true, kind, duration_ms: Date.now() - startedAt });
    }

    // ===== RECONCILE (delete orphans) =====
    // Fetches every live product ID from Woo (all statuses), then deletes local
    // `products` rows whose woo_id is no longer present. Also refreshes counts.
    if (kind === "reconcile") {
      // Runs in the background: the full Woo id listing takes longer than the
      // 150s request limit, which previously killed the prune every night.
      const runReconcile = async () => {
        const t0 = Date.now();
        const perPage = 100;
        const fetchPage = async (page: number): Promise<number[]> => {
          let lastErr = "";
          for (let attempt = 1; attempt <= 4; attempt++) {
            try {
              const qs = new URLSearchParams({ per_page: String(perPage), page: String(page), status: "any", _fields: "id" });
              const { url, headers } = buildWooRequest(origin, "products", qs);
              const ctl = new AbortController();
              const timer = setTimeout(() => ctl.abort(), 25_000);
              const res = await fetch(url, { headers, signal: ctl.signal }).finally(() => clearTimeout(timer));
              const text = await res.text();
              if (res.ok) {
                const batch = JSON.parse(text) as Array<{ id: number }>;
                return Array.isArray(batch) ? batch.map((b) => b.id).filter((n) => typeof n === "number") : [];
              }
              lastErr = `${res.status}: ${text.slice(0, 200)}`;
              if (res.status < 500) break;
            } catch (e) { lastErr = (e as Error).message; }
            await new Promise((r) => setTimeout(r, 800 * attempt));
          }
          throw new Error(`reconcile: Woo products page ${page} failed: ${lastErr}`);
        };
        const liveIds: number[] = [];
        const CONC = 5;
        let done = false;
        for (let start = 1; start <= 500 && !done; start += CONC) {
          const pages = Array.from({ length: CONC }, (_, i) => start + i);
          const results = await Promise.all(pages.map(fetchPage));
          for (const ids of results) {
            if (ids.length === 0) { done = true; continue; }
            liveIds.push(...ids);
          }
        }
        if (liveIds.length < 100) throw new Error(`reconcile aborted: only ${liveIds.length} live ids; refusing to prune`);
        const { data: pruneRes, error: pruneErr } = await supabase.rpc("prune_orphan_products", { _live_woo_ids: liveIds });
        if (pruneErr) throw new Error("prune_orphan_products: " + pruneErr.message);
        try { await supabase.rpc("recompute_category_counts"); } catch { /* ignore */ }
        try { await supabase.rpc("refresh_storefront_products", { _woo_id: null }); } catch { /* ignore */ }
        const deleted = Array.isArray(pruneRes) && pruneRes.length ? Number((pruneRes[0] as any).deleted_count ?? 0) : 0;
        console.log(`[woo-sync] reconcile done: live=${liveIds.length} deleted=${deleted} in ${Date.now() - t0}ms`);
        await supabase.from("sync_runs").insert({
          kind: "reconcile", status: "success", products_synced: deleted,
          duration_ms: Date.now() - t0, finished_at: new Date().toISOString(),
        });
        triggerParityCheck("sync:reconcile");
      };
      const bg = runReconcile().catch(async (e) => {
        console.error("[woo-sync] reconcile failed:", (e as Error).message);
        await supabase.from("sync_runs").insert({
          kind: "reconcile", status: "error", error_message: (e as Error).message.slice(0, 500),
          finished_at: new Date().toISOString(),
        });
      });
      // deno-lint-ignore no-explicit-any
      (globalThis as any).EdgeRuntime?.waitUntil(bg);
      return json(202, { accepted: true, kind });
    }

    // ===== CATEGORY RECONCILE =====
    // Woo does NOT bump `date_modified_gmt` when only a product's category
    // taxonomy is edited (e.g. bulk category removal from the WP admin), so
    // `modified-since` cannot catch those changes and the storefront serves
    // stale category membership until the full ~356-page cycle wraps around.
    //
    // This pass compares each Woo category's current membership against ours,
    // then re-syncs only the products whose membership disagrees. Cheap when
    // nothing changed; fast when a handful of products moved.
    if (kind === "category-reconcile") {
      const SOFT_DEADLINE_MS = 220_000;
      const MAX_REFETCH_PER_RUN = 2000;
      const onlyCategoryId = Number(url.searchParams.get("only_category_id") || "") || null;

      // 1) Load Woo category IDs (all pages).
      const rawCats = await fetchWooPaged(origin, "products/categories", 100);
      const wooCatById = new Map<number, { id: number; slug: string; count: number }>();
      for (const c of rawCats) {
        wooCatById.set(Number(c.id), {
          id: Number(c.id),
          slug: String(c.slug ?? ""),
          count: Number(c.count ?? 0),
        });
      }

      // 2) Load DB direct counts per category from products.category_ids.
      // Paginate: PostgREST caps rows per request, and we have thousands of
      // products — a single .select() would silently truncate to ~1000 rows
      // and make every category look mismatched.
      const dbByCat = new Map<number, Set<number>>();
      const PAGE = 1000;
      for (let from = 0; ; from += PAGE) {
        const { data: pageRows, error: pErr } = await supabase
          .from("products")
          .select("woo_id,category_ids")
          .eq("status", "publish")
          .order("woo_id", { ascending: true })
          .range(from, from + PAGE - 1);
        if (pErr) throw new Error("category-reconcile db read: " + pErr.message);
        const rows = pageRows ?? [];
        for (const p of rows) {
          const ids = Array.isArray(p.category_ids) ? p.category_ids : [];
          for (const cid of ids) {
            const n = Number(cid);
            if (!Number.isFinite(n)) continue;
            if (!dbByCat.has(n)) dbByCat.set(n, new Set());
            dbByCat.get(n)!.add(Number(p.woo_id));
          }
        }
        if (rows.length < PAGE) break;
      }

      // 3) For each Woo category, if the Woo count differs from our DB count,
      //    fetch the current membership from Woo and diff.
      const dirty = new Set<number>();
      const mismatches: any[] = [];
      // Sort by size ascending so tiny/edited categories are handled first —
      // bulk edits usually touch smaller curated categories.
      const sortedCats = [...wooCatById.values()].sort((a, b) => a.count - b.count);
      for (const cat of sortedCats) {
        if (Date.now() - startedAt > SOFT_DEADLINE_MS) break;
        if (dirty.size >= MAX_REFETCH_PER_RUN) break;
        if (onlyCategoryId && cat.id !== onlyCategoryId) continue;

        const dbSet = dbByCat.get(cat.id) ?? new Set<number>();
        // Skip empty categories on both sides — nothing to reconcile.
        if (dbSet.size === 0 && cat.count === 0) continue;
        // Otherwise ALWAYS diff membership. Count equality does not imply
        // membership equality: a bulk edit can swap product A for product B
        // and leave the count identical while our DB is wrong.

        // Fetch current Woo membership (IDs only, `status=publish` mirrors DB).
        const wooIds = new Set<number>();
        for (let page = 1; page <= 20; page++) {
          if (Date.now() - startedAt > SOFT_DEADLINE_MS) break;
          const qs = new URLSearchParams({
            per_page: "100",
            page: String(page),
            category: String(cat.id),
            status: "publish",
            _fields: "id",
          });
          const { url, headers } = buildWooRequest(origin, "products", qs);
          const res = await fetch(url, { headers });
          const text = await res.text();
          if (!res.ok) {
            console.warn(`[category-reconcile] cat ${cat.id} page ${page} ${res.status}: ${text.slice(0, 200)}`);
            break;
          }
          const batch = JSON.parse(text) as Array<{ id: number }>;
          if (!Array.isArray(batch) || batch.length === 0) break;
          for (const b of batch) if (typeof b.id === "number") wooIds.add(b.id);
          if (batch.length < 100) break;
        }

        // Symmetric diff: any product where our membership disagrees needs a
        // fresh pull from Woo so category_ids/category_slugs get corrected.
        const missingFromDb: number[] = [];
        for (const id of wooIds) if (!dbSet.has(id)) missingFromDb.push(id);
        const staleInDb: number[] = [];
        for (const id of dbSet) if (!wooIds.has(id)) staleInDb.push(id);

        for (const id of missingFromDb) dirty.add(id);
        for (const id of staleInDb) dirty.add(id);

        mismatches.push({
          category_id: cat.id,
          slug: cat.slug,
          woo_count: cat.count,
          db_count: dbSet.size,
          missing_from_db: missingFromDb.length,
          stale_in_db: staleInDb.length,
        });
      }

      // 4) Refetch each dirty product and re-upsert (drives category_slugs,
      //    primary_category_slug, category_paths back into agreement).
      const dirtyList = [...dirty].slice(0, MAX_REFETCH_PER_RUN);
      let refetched = 0;
      if (dirtyList.length > 0) {
        const { data: catData } = await supabase
          .from("woo_categories")
          .select("id,slug,name,ancestor_ids,ancestor_slugs,ancestor_names");
        const catById = new Map<number, any>();
        for (const c of catData ?? []) catById.set(c.id as number, c);
        const dict = await loadDictionaries(supabase);

        const fresh = await mapLimit(dirtyList, 5, async (id) => {
          try {
            const qs = new URLSearchParams({});
            const { url, headers } = buildWooRequest(origin, `products/${id}`, qs);
            const res = await fetch(url, { headers });
            if (!res.ok) return null;
            return await res.json();
          } catch {
            return null;
          }
        });
        const alive = fresh.filter((p): p is any => !!p && typeof p.id === "number");
        const deleted = dirtyList.filter(
          (id) => !alive.some((p) => Number(p.id) === Number(id)),
        );
        if (alive.length > 0) {
          const res = await processProductsBatch(
            supabase,
            origin,
            alive,
            catById,
            dict,
            "category-reconcile",
          );
          refetched = res.productsSynced;
        }
        // Any dirty ID that Woo now returns 404 for is genuinely gone — remove
        // it so category counts don't stay inflated forever.
        if (deleted.length > 0) {
          await supabase.from("product_variations").delete().in("woo_product_id", deleted);
          await supabase.from("products").delete().in("woo_id", deleted);
        }
      }

      // 5) Refresh category counts.
      try { await supabase.rpc("recompute_category_counts"); } catch { /* ignore */ }

      if (dirtyList.length > 0) triggerParityCheck("sync:category-reconcile");

      return json(200, {
        ok: true,
        kind,
        categories_scanned: wooCatById.size,
        mismatched: mismatches.length,
        products_refetched: refetched,
        products_marked_dirty: dirtyList.length,
        duration_ms: Date.now() - startedAt,
        mismatches: mismatches.slice(0, 25),
      });
    }

    // ===== SAMPLE AUDIT (no writes) =====
    // Returns a representative cross-category sample with dictionary-driven
    // normalization so the user can review before applying to the full catalog.
    if (kind === "sample-audit") {
      const dict = await loadDictionaries(supabase);
      // Sample mix: balloons, costumes, tableware, decor, candy/favors, seasonal
      const buckets = [
        { label: "Balloons", filter: "balloon" },
        { label: "Costumes", filter: "costume" },
        { label: "Tableware", filter: "plate" },
        { label: "Tableware", filter: "napkin" },
        { label: "Decor", filter: "decor" },
        { label: "Decor", filter: "banner" },
        { label: "Candy/Favor", filter: "candy" },
        { label: "Candy/Favor", filter: "favor" },
        { label: "Seasonal", filter: "halloween" },
        { label: "Seasonal", filter: "christmas" },
      ];
      const out: any[] = [];
      for (const b of buckets) {
        const { data } = await supabase
          .from("products")
          .select("woo_id,name,category_slugs,category_names,full_payload")
          .or(`name.ilike.%${b.filter}%,category_slugs.cs.{${b.filter}}`)
          .limit(5);
        for (const r of data ?? []) {
          const norm = normalizeProductWithDict(r.full_payload ?? {}, r.category_slugs ?? [], dict);
          out.push({
            bucket: b.label,
            woo_id: r.woo_id,
            title: r.name,
            categories: r.category_names,
            woo_attributes: (r.full_payload?.attributes ?? []).map((a: any) => ({ name: a.name, options: a.options })),
            woo_tags: (r.full_payload?.tags ?? []).map((t: any) => t.name),
            normalized: {
              product_type: norm.product_type_norm,
              color_exact: norm.color_exact,
              color_family: norm.color_family,
              size_norm: norm.size_norm,
              size_group: norm.size_group,
              pack_count: norm.pack_count,
              material: norm.material,
              brand: norm.brand,
              theme: norm.theme,
              character: norm.character_name,
              license: norm.license,
              occasion: norm.occasion,
              holiday: norm.holiday,
              audience: norm.audience_gender,
              age_group: norm.age_group,
              balloon_type: norm.balloon_type,
              inflation_type: norm.inflation_type,
            },
            confidence: norm.confidence,
            unmapped: norm.unmapped,
          });
        }
      }
      return json(200, { ok: true, kind, sample_size: out.length, sample: out });
    }

    // ===== NORMALIZE EXISTING PRODUCTS (no Woo refetch) =====
    // Re-runs the normalizer over already-synced rows using full_payload.
    // Pages over the products table to stay under the function timeout.
    if (kind === "normalize") {
      const batchSize = Math.min(500, Math.max(50, perPageParam));
      const startPage = Math.max(1, pageParam);
      const from = (startPage - 1) * batchSize;
      const to = from + batchSize - 1;

      const dict = await loadDictionaries(supabase);
      // `since` limits the pass to products saved after that moment. Each row
      // carries its full Woo payload (~8 KB), so re-reading the whole catalog
      // on every scheduled run moved gigabytes a day out of the database.
      const sinceRaw = url.searchParams.get("since");
      const since = sinceRaw && Number.isFinite(Date.parse(sinceRaw)) ? new Date(sinceRaw).toISOString() : null;
      let normQuery = supabase
        .from("products")
        .select("woo_id,category_slugs,full_payload," + NORMALIZED_FIELDS.join(","), { count: "exact" });
      if (since) normQuery = normQuery.gt("updated_at", since);
      const { data: rows, error: rErr, count } = await normQuery
        .order("woo_id", { ascending: true })
        .range(from, to);
      if (rErr) throw new Error("normalize fetch: " + rErr.message);

      // Only write rows whose normalized values actually changed. Every write
      // to products also rebuilds that product's storefront snapshot row, so
      // rewriting the whole catalog with identical values on each scheduled
      // run was the single largest source of database work.
      let updated = 0;
      let unchanged = 0;
      for (const r of (rows ?? []) as any[]) {
        const norm = normalizeProductWithDict(r.full_payload ?? {}, r.category_slugs ?? [], dict);
        const patch: Record<string, unknown> = {};
        for (const f of NORMALIZED_FIELDS) patch[f] = (norm as any)[f];
        if (sameNormalizedValues(r, patch)) { unchanged++; continue; }
        const { error: uErr } = await supabase.from("products").update(patch).eq("woo_id", r.woo_id);
        if (!uErr) updated++;
      }

      const total = count ?? 0;
      const totalPages = Math.max(1, Math.ceil(total / batchSize));
      const done = startPage >= totalPages;
      return json(200, {
        ok: true,
        kind,
        page: startPage,
        per_page: batchSize,
        total,
        total_pages: totalPages,
        updated,
        unchanged,
        next_page: done ? null : startPage + 1,
        done,
        duration_ms: Date.now() - startedAt,
      });
    }

    // ===== FINGERPRINT SPOT CHECK =====
    // Rolling, cheap diff of the whole catalog. Each run pulls a few pages of
    // lightweight product fields (price/stock/status/categories/modified) in
    // id order, compares them against our rows, and re-pulls ONLY the products
    // that disagree. A cursor in sync_state advances every run so the entire
    // catalog is verified on a predictable rotation, independent of the slow
    // full cycle. Catches Woo edits that never bump date_modified (bulk edits,
    // POS/Lightspeed imports, category moves).
    if (kind === "fingerprint") {
      const SOFT_DEADLINE_MS = 90_000;
      const perPage = Math.min(100, Math.max(20, parseInt(url.searchParams.get("per_page") || "100", 10)));
      const maxPages = Math.min(20, Math.max(1, parseInt(url.searchParams.get("pages") || "6", 10)));

      const { data: st } = await supabase
        .from("sync_state")
        .select("fingerprint_page, fingerprint_cycle_started_at")
        .eq("id", 1)
        .single();
      let page = Math.max(1, Number(st?.fingerprint_page ?? 1));
      let cycleStarted = (st?.fingerprint_cycle_started_at as string | null) ?? new Date().toISOString();

      const dirty = new Set<number>();
      let scanned = 0;
      let totalPages = 0;
      let wrapped = false;
      const pagesLog: any[] = [];

      const num = (v: unknown): number | null => {
        if (v === null || v === undefined || v === "") return null;
        const n = Number(v);
        return Number.isFinite(n) ? n : null;
      };
      // Woo sends "" for "no sale price"; we store 0. Treat both as "unset".
      const money = (v: unknown): number => {
        const n = num(v);
        return n === null ? 0 : n;
      };
      // Only flag a price difference when Woo actually reports a price and the
      // amounts really differ (guards against Woo returning "" for variable
      // parents while we store the derived min price).
      const priceDiffers = (wooVal: unknown, dbVal: unknown): boolean => {
        const a = num(wooVal);
        if (a === null) return false;
        const b = num(dbVal);
        if (b === null) return true;
        return Math.abs(a - b) > 0.005;
      };

      for (let i = 0; i < maxPages; i++) {
        if (Date.now() - startedAt > SOFT_DEADLINE_MS) break;
        let res: { batch: any[]; totalPages: number; total: number };
        try {
          res = await fetchWooSinglePage(origin, "products", page, perPage, {
            orderby: "id",
            order: "asc",
            status: "publish",
            _fields:
              "id,status,catalog_visibility,price,regular_price,sale_price,stock_status,stock_quantity,date_modified_gmt,categories",
          });
        } catch (e) {
          pagesLog.push({ page, error: (e as Error).message.slice(0, 200) });
          break;
        }
        totalPages = res.totalPages || totalPages;
        if (res.batch.length === 0) {
          wrapped = true;
          page = 1;
          cycleStarted = new Date().toISOString();
          break;
        }

        const ids = res.batch.map((p: any) => Number(p.id)).filter(Number.isFinite);
        const { data: rows } = await supabase
          .from("products")
          .select("woo_id,status,catalog_visibility,price,regular_price,sale_price,stock_status,stock_quantity,date_modified,category_ids")
          .in("woo_id", ids);
        const byId = new Map<number, any>();
        for (const r of rows ?? []) byId.set(Number(r.woo_id), r);

        for (const p of res.batch) {
          scanned += 1;
          const id = Number(p.id);
          const row = byId.get(id);
          if (!row) {
            dirty.add(id);
            continue;
          }
          const wooCats = (Array.isArray(p.categories) ? p.categories : [])
            .map((c: any) => Number(c.id))
            .filter(Number.isFinite)
            .sort((a: number, b: number) => a - b)
            .join(",");
          const dbCats = (Array.isArray(row.category_ids) ? row.category_ids : [])
            .map((c: any) => Number(c))
            .filter(Number.isFinite)
            .sort((a: number, b: number) => a - b)
            .join(",");
          const wooModified = p.date_modified_gmt ? new Date(`${p.date_modified_gmt}Z`).getTime() : null;
          const dbModified = row.date_modified ? new Date(row.date_modified as string).getTime() : null;

          const differs =
            (p.status ?? null) !== (row.status ?? null) ||
            (p.catalog_visibility ?? null) !== (row.catalog_visibility ?? null) ||
            priceDiffers(p.price, row.price) ||
            priceDiffers(p.regular_price, row.regular_price) ||
            Math.abs(money(p.sale_price) - money(row.sale_price)) > 0.005 ||
            (p.stock_status ?? null) !== (row.stock_status ?? null) ||
            num(p.stock_quantity) !== num(row.stock_quantity) ||
            wooCats !== dbCats ||
            (wooModified !== null && dbModified !== null && Math.abs(wooModified - dbModified) > 60_000);

          if (differs) dirty.add(id);
        }

        pagesLog.push({ page, count: res.batch.length, total_pages: res.totalPages });

        if (totalPages && page >= totalPages) {
          wrapped = true;
          page = 1;
          cycleStarted = new Date().toISOString();
          break;
        }
        page += 1;
      }

      // Re-pull the products that disagreed.
      let repaired = 0;
      const dirtyList = [...dirty].slice(0, 400);
      if (dirtyList.length > 0) {
        const { data: catData } = await supabase
          .from("woo_categories")
          .select("id,slug,name,ancestor_ids,ancestor_slugs,ancestor_names");
        const catById = new Map<number, any>();
        for (const c of catData ?? []) catById.set(c.id as number, c);
        const dict = await loadDictionaries(supabase);

        const fresh = await mapLimit(dirtyList, 5, async (id) => {
          try {
            const { url: u, headers } = buildWooRequest(origin, `products/${id}`, new URLSearchParams({}));
            const r = await fetch(u, { headers, signal: AbortSignal.timeout(20_000) });
            if (!r.ok) return null;
            return await r.json();
          } catch {
            return null;
          }
        });
        const alive = fresh.filter((p): p is any => !!p && typeof p.id === "number");
        if (alive.length > 0) {
          const out = await processProductsBatch(supabase, origin, alive, catById, dict, "fingerprint");
          repaired = out.productsSynced;
        }
      }

      await supabase.from("sync_state").update({
        fingerprint_page: page,
        fingerprint_last_at: new Date().toISOString(),
        fingerprint_cycle_started_at: cycleStarted,
        fingerprint_total_pages: totalPages || null,
        fingerprint_dirty_last: dirtyList.length,
      }).eq("id", 1);

      if (repaired > 0) {
        try { await supabase.rpc("recompute_category_counts"); } catch { /* ignore */ }
      }

      return json(200, {
        ok: true,
        kind,
        scanned,
        dirty: dirtyList.length,
        repaired,
        next_page: page,
        total_pages: totalPages || null,
        wrapped,
        pages: pagesLog,
        duration_ms: Date.now() - startedAt,
      });
    }

    // ===== MODIFIED-SINCE INCREMENTAL PASS =====
    // Pulls only products modified after `?since=<iso>` (or the last
    // successful modified-since watermark in sync_state). Loops pages until
    // the batch is empty or the soft deadline is hit. Uses per_page=50 with
    // orderby=modified,desc so the newest changes land first.
    if (kind === "modified-since") {
      const SOFT_DEADLINE_MS = 120_000;
      const MAX_PAGES = 50;
      const perPage = Math.min(
        100,
        Math.max(10, parseInt(url.searchParams.get("per_page") || "50", 10)),
      );

      // Watermark: explicit ?since= wins; otherwise read from sync_state, and
      // fall back to 24h ago on first run.
      let sinceIso = url.searchParams.get("since");
      if (!sinceIso) {
        const { data: st } = await supabase
          .from("sync_state")
          .select("last_modified_sync_at")
          .eq("id", 1)
          .single();
        sinceIso = (st?.last_modified_sync_at as string | null) ??
          new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      }
      // Overlap the watermark by 5 minutes so a change happening right at the
      // previous run's boundary (or one delayed by Woo's own indexing) is not
      // missed. Upserts are idempotent so re-processing is harmless.
      const overlappedMs = new Date(sinceIso).getTime() - 5 * 60 * 1000;
      // Woo expects UTC seconds precision without "Z".
      const modifiedAfter = new Date(overlappedMs).toISOString().replace(/\.\d{3}Z$/, "");

      // Category map + normalization dict shared across pages.
      const { data: catData } = await supabase
        .from("woo_categories")
        .select("id,slug,name,ancestor_ids,ancestor_slugs,ancestor_names");
      const catById = new Map<number, any>();
      for (const c of catData ?? []) catById.set(c.id as number, c);
      const dict = await loadDictionaries(supabase);

      // Stamp the new watermark BEFORE fetching so we don't miss items
      // modified while this run is executing.
      const runStartedAtIso = new Date().toISOString();

      let totalProducts = 0;
      let totalVariations = 0;
      const pagesLog: any[] = [];
      for (let page = 1; page <= MAX_PAGES; page++) {
        if (Date.now() - startedAt > SOFT_DEADLINE_MS) break;
        const { batch, total, totalPages } = await fetchWooSinglePage(
          origin,
          "products",
          page,
          perPage,
          {
            status: "publish",
            orderby: "modified",
            order: "desc",
            modified_after: modifiedAfter,
          },
        );
        if (batch.length === 0) {
          pagesLog.push({ page, count: 0, total_pages: totalPages });
          break;
        }
        const { productsSynced, variationsSynced } = await processProductsBatch(
          supabase,
          origin,
          batch,
          catById,
          dict,
          `modified-since page ${page}`,
        );
        totalProducts += productsSynced;
        totalVariations += variationsSynced;
        pagesLog.push({ page, count: batch.length, total, total_pages: totalPages });
        if (batch.length < perPage || page >= totalPages) break;
      }

      await supabase.from("sync_state").update({
        last_modified_sync_at: runStartedAtIso,
      }).eq("id", 1);

      if (totalProducts > 0) triggerParityCheck("sync:modified-since");

      return json(200, {
        ok: true,
        kind,
        since: modifiedAfter,
        watermark_new: runStartedAtIso,
        per_page: perPage,
        products_synced: totalProducts,
        variations_synced: totalVariations,
        pages: pagesLog,
        duration_ms: Date.now() - startedAt,
      });
    }

    // ===== PRODUCTS BATCH (single page) =====
    if (kind === "products") {
      // Load category map (small) for ancestry/path mapping
      const { data: catData } = await supabase
        .from("woo_categories")
        .select("id,slug,name,ancestor_ids,ancestor_slugs,ancestor_names");
      const catById = new Map<number, any>();
      for (const c of catData ?? []) catById.set(c.id as number, c);
      const dict = await loadDictionaries(supabase);

      const { batch, totalPages, total } = await fetchWooSinglePage(
        origin,
        "products",
        pageParam,
        perPageParam,
        (() => {
          const f: Record<string, string> = {
            status: "publish",
            // Sync newest / most recently modified products first so recent
            // Woo edits (e.g. re-categorized items) propagate before we crawl
            // the long tail of untouched historical products.
            orderby: "modified",
            order: "desc",
          };
          const cat = url.searchParams.get("category");
          if (cat) f.category = cat;
          return f;
        })(),
      );

      const jobInsert = await supabase
        .from("sync_jobs")
        .insert({
          kind: "products",
          status: "running",
          last_synced_page: pageParam,
          total_pages: totalPages,
          per_page: perPageParam,
        })
        .select("id")
        .single();
      const jobId = jobInsert.data?.id;

      if (batch.length === 0) {
        if (jobId) {
          await supabase.from("sync_jobs").update({
            status: "success",
            products_synced: 0,
          }).eq("id", jobId);
        }
        return json(200, {
          ok: true,
          kind,
          page: pageParam,
          per_page: perPageParam,
          total_pages: totalPages,
          total,
          products_synced: 0,
          done: true,
          duration_ms: Date.now() - startedAt,
        });
      }

      let productsSynced = 0;
      let variationsSynced = 0;
      try {
        const res = await processProductsBatch(
          supabase,
          origin,
          batch,
          catById,
          dict,
          `page ${pageParam}`,
        );
        productsSynced = res.productsSynced;
        variationsSynced = res.variationsSynced;
      } catch (e) {
        if (jobId) {
          await supabase.from("sync_jobs").update({
            status: "error",
            error: (e as Error).message,
          }).eq("id", jobId);
        }
        throw e;
      }

      if (jobId) {
        await supabase.from("sync_jobs").update({
          status: "success",
          products_synced: productsSynced,
        }).eq("id", jobId);
      }

      const done = pageParam >= totalPages;
      if (done) triggerParityCheck("sync:products");
      return json(200, {
        ok: true,
        kind,
        page: pageParam,
        per_page: perPageParam,
        total_pages: totalPages,
        total,
        products_synced: productsSynced,
        variations_synced: variationsSynced,
        next_page: done ? null : pageParam + 1,
        done,
        duration_ms: Date.now() - startedAt,
      });
    }

    return json(400, {
      error: "Unknown kind. Use kind=categories | products | recompute",
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[woo-sync] failed:", message);
    return json(500, { error: message });
  }
});