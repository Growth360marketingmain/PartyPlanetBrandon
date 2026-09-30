import { sendAppEmail } from "../_shared/transactional-email-templates/send-and-log.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { deriveBirthdayCategories } from "../_shared/birthdayCharacterKeywords.ts";
import { deriveMylarTierSlug, deriveShapeLeafSlugs } from "../_shared/mylarTierRules.ts";
import { wooFetch } from "../_shared/woo.ts";

// Fires the parity-check consistency verifier without blocking the webhook
// response. Wrapped in a try/catch so nothing here can affect the Woo -> DB
// write path.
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
    }).catch((e) => console.warn("[woo-webhook] parity-check trigger failed:", (e as Error).message));
  } catch (e) {
    console.warn("[woo-webhook] parity-check schedule failed:", (e as Error).message);
  }
}

function mergeDerived(name: string | null | undefined, categorySlugs: string[]): string[] {
  const set = new Set<string>(deriveBirthdayCategories(name));
  const tier = deriveMylarTierSlug({ name, categorySlugs });
  if (tier) set.add(tier);
  for (const leaf of deriveShapeLeafSlugs({ name, categorySlugs })) set.add(leaf);
  return Array.from(set);
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-wc-webhook-signature, x-wc-webhook-topic, x-wc-webhook-event, x-wc-webhook-resource, x-wc-webhook-id",
  "Access-Control-Allow-Methods": "GET, HEAD, POST, OPTIONS",
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

async function verifySignature(secret: string, body: string, signature: string | null) {
  const cleanSecret = secret.trim();
  const cleanSignature = signature?.trim();
  if (!cleanSecret || !cleanSignature) return false;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(cleanSecret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sigBytes = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(body));
  const expected = btoa(String.fromCharCode(...new Uint8Array(sigBytes)));
  if (expected.length !== cleanSignature.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= expected.charCodeAt(i) ^ cleanSignature.charCodeAt(i);
  }
  return diff === 0;
}

async function getWebhookSecrets(supabase: any) {
  const secrets = new Set<string>();
  const envSecret = Deno.env.get("WOO_WEBHOOK_SECRET")?.trim();
  if (envSecret) secrets.add(envSecret);
  try {
    const { data: secretRow, error } = await supabase
      .from("app_secrets")
      .select("value")
      .eq("key", "WOO_WEBHOOK_SECRET")
      .maybeSingle();
    if (error) throw error;
    const savedSecret = secretRow?.value?.trim();
    if (savedSecret) secrets.add(savedSecret);
  } catch (e) {
    console.warn("[woo-webhook] app_secrets lookup failed", e);
  }
  return Array.from(secrets);
}

const num = (v: unknown) => {
  const n = typeof v === "string" ? Number(v) : (typeof v === "number" ? v : NaN);
  return Number.isFinite(n) ? n : null;
};

// Read a Woo REST response via the connector gateway and fail loudly with
// status + body preview when it isn't JSON (e.g. an HTML challenge page).
async function wooReadJson<T = any>(path: string): Promise<T> {
  // Cache-bust every read. Woo/host page caching can hand back a snapshot
  // taken moments before the save that triggered this webhook, which is how
  // a freshly attached product photo ends up missing from our mirror.
  const sep = path.includes("?") ? "&" : "?";
  const res = await wooFetch(`${path}${sep}_cb=${Date.now()}`);
  const ct = res.headers.get("content-type") ?? "";
  const text = await res.text();
  if (!res.ok || !ct.includes("application/json")) {
    throw new Error(
      `Woo ${path} ${res.status} ct=${ct || "none"} body=${text.slice(0, 300)}`,
    );
  }
  try {
    return JSON.parse(text) as T;
  } catch (e) {
    throw new Error(
      `Woo ${path} JSON parse failed: ${(e as Error).message} body=${text.slice(0, 300)}`,
    );
  }
}

async function fetchVariations(productId: number): Promise<any[]> {
  const all: any[] = [];
  for (let page = 1; page <= 10; page++) {
    const batch = await wooReadJson<any[]>(
      `/products/${productId}/variations?per_page=100&page=${page}`,
    ).catch((e) => {
      console.warn(`[woo-webhook] variations page ${page} failed: ${(e as Error).message}`);
      return [] as any[];
    });
    if (!Array.isArray(batch) || batch.length === 0) break;
    all.push(...batch);
    if (batch.length < 100) break;
  }
  return all;
}

// ---------------------------------------------------------------------------
// Fast-path helpers
// ---------------------------------------------------------------------------

/** Run work after the response is returned, when the edge runtime allows it. */
function runBackground(label: string, work: Promise<unknown>) {
  const guarded = Promise.resolve(work).catch((e: unknown) =>
    console.warn(`[woo-webhook] background ${label} failed:`, (e as Error).message)
  );
  // @ts-ignore - EdgeRuntime is provided by the Supabase edge runtime.
  if (typeof EdgeRuntime !== "undefined" && EdgeRuntime?.waitUntil) {
    // @ts-ignore
    EdgeRuntime.waitUntil(guarded);
  }
  return guarded;
}

/**
 * Woo product webhooks ship the whole product object. When the payload is
 * complete we upsert straight from it instead of paying a round-trip back to
 * WordPress, which is what made each delivery take 6-9s.
 */
function payloadIsCompleteProduct(p: any): boolean {
  return Boolean(
    p &&
      typeof p.id === "number" &&
      typeof p.name === "string" &&
      typeof p.slug === "string" &&
      typeof p.type === "string" &&
      Array.isArray(p.categories),
  );
}

/**
 * Debounce repeat parent recomputes. Lightspeed pushes fire one webhook per
 * variation, so a 5-size costume arrives as 6 deliveries within seconds and
 * used to trigger 6 competing heavy writes on the same rows. The claim lives
 * in the database because each delivery usually gets a cold isolate.
 */
const PARENT_DEBOUNCE_SECONDS = 20;

async function shouldRecomputeParent(supabase: any, parentId: number): Promise<boolean> {
  const { data, error } = await supabase.rpc("claim_parent_recompute", {
    _woo_id: parentId,
    _window_seconds: PARENT_DEBOUNCE_SECONDS,
  });
  if (error) {
    console.warn(`[woo-webhook] debounce claim failed: ${error.message}`);
    return true;
  }
  return data === true;
}

/** Refresh the fast storefront snapshot for one product so shoppers see it now. */
async function refreshSnapshot(supabase: any, wooId: number) {
  const { error } = await supabase.rpc("refresh_storefront_products", { _woo_id: wooId });
  if (error) console.warn(`[woo-webhook] snapshot refresh ${wooId} failed: ${error.message}`);
}

/** Map a single variation webhook payload to a product_variations row. */
function mapVariationRow(v: any, parentId: number, idx = 0) {
  const img = Array.isArray(v.image) ? v.image[0] : v.image;
  return {
    woo_variation_id: v.id,
    woo_product_id: parentId,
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
  };
}

function payloadIsCompleteVariation(v: any): boolean {
  return Boolean(
    v && typeof v.id === "number" && (v.price !== undefined || v.stock_status !== undefined),
  );
}

function deriveFromVariations(variations: any[]) {
  const prices: number[] = [];
  const regulars: number[] = [];
  const sales: number[] = [];
  let anyInStock = false;
  let anyOnSale = false;
  for (const v of variations) {
    const p = Number(v.price);
    const r = Number(v.regular_price);
    const s = Number(v.sale_price);
    if (Number.isFinite(p) && p > 0) prices.push(p);
    if (Number.isFinite(r) && r > 0) regulars.push(r);
    if (Number.isFinite(s) && s > 0) sales.push(s);
    if (v.stock_status === "instock") anyInStock = true;
    if (v.on_sale) anyOnSale = true;
  }
  return {
    minPrice: prices.length ? Math.min(...prices) : null,
    minRegular: regulars.length ? Math.min(...regulars) : null,
    minSale: sales.length ? Math.min(...sales) : null,
    inStock: anyInStock,
    onSale: anyOnSale,
  };
}

function mapProduct(p: any, variations?: any[]) {
  const cats = Array.isArray(p.categories) ? p.categories : [];
  const img = Array.isArray(p.images) ? p.images[0] : null;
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
  // Stock quantity: prefer parent's own value; else sum in-stock variations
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
    category_ids: cats.map((c: any) => c.id),
    category_slugs: cats.map((c: any) => c.slug),
    category_names: cats.map((c: any) => c.name),
    category_paths: cats.map((c: any) => c.slug),
    primary_category_id: cats[0]?.id ?? null,
    primary_category_slug: cats[0]?.slug ?? null,
    total_sales: p.total_sales ?? 0,
    date_created: p.date_created_gmt ? `${p.date_created_gmt}Z` : null,
    date_modified: p.date_modified_gmt ? `${p.date_modified_gmt}Z` : null,
    full_payload: p,
    // Woo is the sole source of truth for category membership. We intentionally
    // clear any previously-derived category slugs so the storefront only ever
    // shows a product in a category if Woo says it belongs there.
    derived_category_slugs: [],
  };
}

async function syncProductVariations(supabase: any, wooProductId: number, productRowId: string | null) {
  const variations = await fetchVariations(wooProductId);
  if (variations.length === 0) {
    // Wipe any stale rows for non-variable products
    await supabase.from("product_variations").delete().eq("woo_product_id", wooProductId);
    return { variations: [], synced: 0 };
  }
  const rows = variations.map((v: any, idx: number) => {
    const img = Array.isArray(v.image) ? v.image[0] : v.image;
    return {
      woo_variation_id: v.id,
      woo_product_id: wooProductId,
      product_id: productRowId,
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
    };
  });
  const currentIds = rows.map((r) => r.woo_variation_id);
  // Compute stale ids in code — `NOT IN (huge list)` triggers Postgres
  // statement timeouts on products with many variations.
  const currentSet = new Set<number>(currentIds.map((n) => Number(n)));
  const { data: existingRows } = await supabase
    .from("product_variations")
    .select("woo_variation_id")
    .eq("woo_product_id", wooProductId);
  const staleIds = (existingRows ?? [])
    .map((r: any) => Number(r.woo_variation_id))
    .filter((id) => !currentSet.has(id));
  if (staleIds.length > 0) {
    await supabase.from("product_variations").delete().in("woo_variation_id", staleIds);
  }
  await supabase.from("product_variations").upsert(rows, { onConflict: "woo_variation_id" });
  return { variations, synced: rows.length };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method === "HEAD") return new Response(null, { status: 200, headers: corsHeaders });
  if (req.method === "GET") return json(200, { ok: true, function: "woo-webhook" });
  if (req.method !== "POST") return json(405, { error: "Method not allowed" });

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  const bodyText = await req.text();
  const topic = req.headers.get("x-wc-webhook-topic") || "";
  const startedAt = Date.now();

  // Log every delivery attempt up-front so signature drift is visible.
  const { data: runRow } = await supabase
    .from("sync_runs")
    .insert({ kind: "webhook", status: "running" })
    .select("id")
    .single();

  const secrets = await getWebhookSecrets(supabase);
  if (secrets.length > 0) {
    const sig = req.headers.get("x-wc-webhook-signature");
    // WooCommerce sends a signature-less "ping" POST when a webhook is
    // first saved (no topic header, tiny body like {"webhook_id":N}). Woo's
    // UI marks the webhook broken unless we return 2xx to that ping.
    if (!sig && !topic) {
      if (runRow?.id) {
        await supabase.from("sync_runs").update({
          status: "success",
          error_message: "ping",
          duration_ms: Date.now() - startedAt,
          finished_at: new Date().toISOString(),
        }).eq("id", runRow.id);
      }
      return json(200, { ok: true, ping: true });
    }
    const ok = (await Promise.all(secrets.map((secret) => verifySignature(secret, bodyText, sig)))).some(Boolean);
    if (!ok) {
      const msg = `Invalid signature topic=${topic || "unknown"} has_signature=${Boolean(sig)} body_length=${bodyText.length} configured_secrets=${secrets.length}`;
      console.warn(`[woo-webhook] ${msg}`);
      if (runRow?.id) {
        await supabase.from("sync_runs").update({
          status: "error",
          error_message: msg,
          duration_ms: Date.now() - startedAt,
          finished_at: new Date().toISOString(),
        }).eq("id", runRow.id);
      }
      return json(401, { error: "Invalid signature. The WooCommerce Secret field must exactly match the saved webhook secret." });
    }
  }

  let payload: any = {};
  try { payload = JSON.parse(bodyText); } catch { /* ignore */ }

  console.log(`[woo-webhook] topic=${topic} id=${payload?.id}`);

  try {
    if (topic.startsWith("product.")) {
      if (topic === "product.deleted" || payload?.deleted) {
        await supabase.from("product_variations").delete().eq("woo_product_id", payload.id);
        await supabase.from("products").delete().eq("woo_id", payload.id);
      } else if (payload?.id) {
        const wooId = Number(payload.id);
        const complete = payloadIsCompleteProduct(payload);
        // Fast path: the webhook body already carries the full product, so
        // write it immediately and leave the slower work for the background.
        const base = complete ? payload : await wooReadJson<any>(`/products/${wooId}`);
        const needsVariations = base?.type === "variable";

        if (complete) {
          await supabase.from("products").upsert(mapProduct(base), { onConflict: "woo_id" });
          await refreshSnapshot(supabase, wooId);
        }

        const finish = (async () => {
          let variations: any[] = [];
          if (needsVariations) {
            const synced = await syncProductVariations(supabase, wooId, null);
            variations = synced.variations;
          }
          await supabase
            .from("products")
            .upsert(mapProduct(base, variations), { onConflict: "woo_id" });
          if (variations.length > 0) {
            const { data: prodRow } = await supabase
              .from("products").select("id").eq("woo_id", wooId).maybeSingle();
            if (prodRow?.id) {
              await supabase.from("product_variations")
                .update({ product_id: prodRow.id })
                .eq("woo_product_id", wooId);
            }
          }
          await refreshSnapshot(supabase, wooId);
          await supabase.functions.invoke("product-classify", { body: { woo_id: wooId } });
        })();

        if (complete) {
          runBackground(`product ${wooId}`, finish);
        } else {
          await finish.catch((e: unknown) =>
            console.warn(`[woo-webhook] product ${wooId} finish failed:`, (e as Error).message)
          );
        }
      }
      // Recomputing category counts is slow and not needed to acknowledge
      // the webhook, so it always runs in the background.
      runBackground("recompute_category_counts", supabase.rpc("recompute_category_counts"));
      triggerParityCheck(`webhook:${topic}`);
    } else if (topic.startsWith("product_variation.") || topic.startsWith("variant.")) {
      const isDeleted = topic.endsWith(".deleted") || payload?.deleted;
      let parentId = payload?.parent_id ?? payload?.product_id;
      if (isDeleted && payload?.id) {
        const { data: existing } = await supabase
          .from("product_variations")
          .select("woo_product_id")
          .eq("woo_variation_id", Number(payload.id))
          .maybeSingle();
        if (!parentId && existing?.woo_product_id) parentId = existing.woo_product_id;
        await supabase.from("product_variations").delete().eq("woo_variation_id", Number(payload.id));
      }
      if (parentId) {
        const parent = Number(parentId);
        // Fast path: write the single changed variation straight from the
        // webhook body so price/stock changes land in well under a second.
        if (!isDeleted && payloadIsCompleteVariation(payload)) {
          const { data: prodRow } = await supabase
            .from("products").select("id").eq("woo_id", parent).maybeSingle();
          const row = { ...mapVariationRow(payload, parent), product_id: prodRow?.id ?? null };
          const { error: varErr } = await supabase
            .from("product_variations")
            .upsert(row, { onConflict: "woo_variation_id" });
          if (varErr) console.warn(`[woo-webhook] variation upsert failed: ${varErr.message}`);
          else await refreshSnapshot(supabase, parent);
        }

        // Full parent reconciliation is debounced: one recompute per burst of
        // variation webhooks for the same product.
        if (shouldRecomputeParent(parent)) {
          const reconcile = (async () => {
            const fresh = await wooReadJson<any>(`/products/${parent}`);
            const synced = await syncProductVariations(supabase, parent, null);
            await supabase.from("products")
              .upsert(mapProduct(fresh, synced.variations), { onConflict: "woo_id" });
            await refreshSnapshot(supabase, parent);
            await supabase.functions.invoke("product-classify", { body: { woo_id: parent } });
          })();
          if (isDeleted || !payloadIsCompleteVariation(payload)) {
            await reconcile.catch((e: unknown) =>
              console.warn(`[woo-webhook] parent ${parent} reconcile failed:`, (e as Error).message)
            );
          } else {
            runBackground(`parent ${parent}`, reconcile);
          }
        }
      }
    } else if (topic.startsWith("product_category.") || topic.startsWith("category.")) {
      const isDeleted = topic.endsWith(".deleted") || payload?.deleted;
      if (isDeleted && payload?.id) {
        await supabase.from("woo_categories").delete().eq("id", Number(payload.id));
      }
      // Paginate through ALL categories — Woo caps per_page at 100. A single
      // unpaginated request would treat every category beyond page 1 as stale
      // and delete them below.
      const cats: any[] = [];
      let fetchOk = true;
      for (let page = 1; page <= 50; page++) {
        const batch = await wooReadJson<any[]>(
          `/products/categories?per_page=100&page=${page}`,
        ).catch((e) => {
          console.warn(`[woo-webhook] categories refetch failed p${page}: ${(e as Error).message}`);
          fetchOk = false;
          return [] as any[];
        });
        if (!fetchOk) break;
        if (!Array.isArray(batch) || batch.length === 0) break;
        cats.push(...batch);
        if (batch.length < 100) break;
      }
      if (fetchOk && cats.length > 0) {
        const rows = cats.map((c: any) => ({
          id: c.id, name: c.name, slug: c.slug,
          parent_id: c.parent || null, description: c.description ?? null,
          image_url: c.image?.src ?? null, menu_order: c.menu_order ?? 0,
        }));
        await supabase.from("woo_categories").upsert(rows, { onConflict: "id" });
        // Prune categories that no longer exist in Woo (covers deletes even
        // when the delete event fires without a full-refresh peer). Safety
        // floor: refuse to prune if the live list looks impossibly small,
        // which would indicate a partial/failed fetch.
        const liveIds = cats.map((c: any) => Number(c.id)).filter(Number.isFinite);
        if (liveIds.length >= 50) {
          const { data: existing } = await supabase.from("woo_categories").select("id");
          const stale = (existing ?? [])
            .map((r: any) => Number(r.id))
            .filter((id) => !liveIds.includes(id));
          if (stale.length > 0) {
            await supabase.from("woo_categories").delete().in("id", stale);
          }
        } else {
          console.warn(`[woo-webhook] skipping prune, live count too small (${liveIds.length})`);
        }
      }
      // @ts-ignore
      if (typeof EdgeRuntime !== "undefined" && EdgeRuntime?.waitUntil) {
        // @ts-ignore
        EdgeRuntime.waitUntil(
          supabase.rpc("recompute_category_counts").then(
            () => {},
            (e: unknown) => console.error("[woo-webhook] recompute failed:", e),
          ),
        );
      }
    } else if (topic.startsWith("order.")) {
      // Order events: order.created, order.updated, order.deleted, order.restored
      const orderId = Number(payload?.id);
      if (topic === "order.deleted" && orderId) {
        await supabase.from("orders").delete().eq("woo_order_id", orderId);
      } else if (orderId) {
        // Re-fetch the canonical order — Woo webhook bodies often lag or are partial.
        let order: any = payload;
        try {
          // Cache-bust: some Woo stores have WP object/page caching that returns
          // stale REST responses right after a status change. Adding a unique
          // query param typically bypasses those caches.
          order = await wooReadJson<any>(`/orders/${orderId}?_ts=${Date.now()}`);
        } catch (e) {
          console.warn(`[woo-webhook] order refetch failed, using webhook body: ${(e as Error).message}`);
        }
        // If the refetch (or payload fallback) still reports a laggy status,
        // promote it using the authoritative date fields. Woo sets date_paid
        // when payment clears and date_completed when the order is finished;
        // when those are present the status must be at least processing /
        // completed, so we override a stale "pending".
        const rawStatus = String(order?.status ?? "pending");
        let effectiveStatus = rawStatus;
        const isTerminal = ["cancelled", "refunded", "failed", "trash"].includes(rawStatus);
        if (!isTerminal) {
          if (order?.date_completed && rawStatus === "pending") {
            effectiveStatus = "completed";
          } else if (order?.date_paid && rawStatus === "pending") {
            effectiveStatus = "processing";
          }
        }
        if (effectiveStatus !== rawStatus) {
          console.log(`[woo-webhook] order ${orderId} promoted status ${rawStatus} → ${effectiveStatus} via date fields`);
          order.status = effectiveStatus;
        }
        const shippingMeta = Array.isArray(order?.meta_data) ? order.meta_data : [];
        const getMeta = (k: string) =>
          shippingMeta.find((m: any) => m?.key === k)?.value ?? null;
        const tracking = getMeta("_tracking_number") ?? getMeta("pp_tracking_number");
        const carrier = getMeta("_tracking_provider") ?? getMeta("pp_shipping_carrier");
        const trackingUrl = getMeta("_tracking_url") ?? getMeta("pp_tracking_url");
        const fulfillment = getMeta("pp_fulfillment");
        // Read the previous DB row BEFORE upsert so we can detect status transitions
        // and fire the matching customer/owner emails exactly once per change.
        const { data: prevRow } = await supabase
          .from("orders")
          .select("status, shipping_tracking, shipping_carrier, tracking_url")
          .eq("woo_order_id", orderId)
          .maybeSingle();
        const prevStatus = prevRow?.status ?? null;
        const prevTracking = prevRow?.shipping_tracking ?? null;
        const newStatus = String(order?.status ?? "pending");
        const row = {
          woo_order_id: orderId,
          order_number: String(order?.number ?? orderId),
          status: newStatus,
          payment_status: order?.date_paid ? "paid" : (order?.status === "failed" ? "failed" : null),
          fulfillment: fulfillment ? String(fulfillment) : null,
          email: order?.billing?.email ?? null,
          customer_name: [order?.billing?.first_name, order?.billing?.last_name].filter(Boolean).join(" ") || null,
          currency: String(order?.currency ?? "USD"),
          subtotal: num(order?.subtotal) ?? (num(order?.total) != null && num(order?.total_tax) != null && num(order?.shipping_total) != null
            ? (num(order?.total)! - (num(order?.total_tax) ?? 0) - (num(order?.shipping_total) ?? 0) + (num(order?.discount_total) ?? 0))
            : 0),
          discount_total: num(order?.discount_total) ?? 0,
          shipping_total: num(order?.shipping_total) ?? 0,
          tax_total: num(order?.total_tax) ?? 0,
          total: num(order?.total) ?? 0,
          transaction_id: order?.transaction_id || null,
          date_paid: order?.date_paid ? new Date(order.date_paid).toISOString() : null,
          date_completed: order?.date_completed ? new Date(order.date_completed).toISOString() : null,
          shipping_carrier: carrier ? String(carrier) : null,
          shipping_tracking: tracking ? String(tracking) : null,
          tracking_url: trackingUrl ? String(trackingUrl) : null,
          meta: { line_items: order?.line_items ?? [], shipping_lines: order?.shipping_lines ?? [] },
        };
        await supabase.from("orders").upsert(row, { onConflict: "woo_order_id" });
        console.log(`[woo-webhook] order ${orderId} → status=${row.status}`);

        // ---- Status-transition emails ----
        // Only fire on an actual change (or on first sight of an order).
        // Idempotency keys make Woo re-deliveries safe.
        const firstName = (n: string | null | undefined) => (n ?? "").split(" ")[0] || undefined;
        const customerEmail = row.email;
        const custName = firstName(row.customer_name);
        const orderNumber = row.order_number;

        // Send through Lovable's managed email delivery. Retries, rate limits,
        // and suppression are handled server-side; we only log the outcome.
        const sendEmail = async (templateName: string, recipient: string, data: Record<string, unknown>, key: string) => {
          const result = await sendAppEmail(templateName, recipient, {
            idempotencyKey: key,
            templateData: data,
          });
          if (!result.sent) {
            console.error(`[woo-webhook] ${templateName} not sent reason=${result.reason}`);
          }
        };

        // Send order-confirmation + new-order-owner the first time this order
        // becomes "meaningful" (payment cleared / placed as processing/on-hold
        // / completed / ready-for-pickup). Covers two cases:
        //   1. Orders placed directly in Woo (prevRow is null).
        //   2. Storefront orders that create a pending row before payment;
        //      when Stripe finalizes and Woo flips pending → processing,
        //      the client may not reach OrderConfirmation.tsx (3DS redirect,
        //      closed tab, async ACH). The idempotency key ensures only one
        //      send per order even if the client also fires.
        const meaningful = ["processing", "on-hold", "completed", "ready-for-pickup"];
        const prevWasMeaningful = prevStatus ? meaningful.includes(prevStatus) : false;
        const shouldSendConfirmation =
          customerEmail && meaningful.includes(newStatus) && !prevWasMeaningful;
        if (shouldSendConfirmation) {
          // Build a rich payload so the email templates render items, dates,
          // address, and price breakdown (not just the total).
          const items = (Array.isArray(order?.line_items) ? order.line_items : []).map(
            (li: any) => {
              const qty = Number(li?.quantity) || 0;
              const lineTotal = Number(li?.total) || 0;
              const unit = qty > 0 ? lineTotal / qty : Number(li?.price) || 0;
              const variantSummary = Array.isArray(li?.meta_data)
                ? li.meta_data
                    .filter(
                      (m: any) =>
                        m?.key &&
                        !String(m.key).startsWith("_") &&
                        m?.display_value != null &&
                        String(m.display_value).length < 120,
                    )
                    .map((m: any) => `${m.display_key ?? m.key}: ${m.display_value}`)
                    .join(" · ")
                : undefined;
              return {
                name: String(li?.name ?? "Item"),
                quantity: qty,
                price: unit,
                variantSummary: variantSummary || undefined,
              };
            },
          );
          const pickupDate = getMeta("pp_pickup_date");
          const pickupTime = getMeta("pp_pickup_time");
          const deliveryDate = getMeta("pp_delivery_date");
          const deliveryTime = getMeta("pp_delivery_time");
          const policyAcceptedAt = getMeta("pp_policy_accepted_at");
          const sRaw = order?.shipping ?? {};
          const s = (sRaw?.address_1 ? sRaw : order?.billing) ?? {};
          const shippingAddress = [
            [s.address_1, s.address_2].filter(Boolean).join(" "),
            [s.city, s.state, s.postcode].filter(Boolean).join(", "),
            s.country,
          ]
            .filter((line) => line && String(line).trim().length > 0)
            .join(" · ") || undefined;
          const shippingMethod =
            Array.isArray(order?.shipping_lines) && order.shipping_lines.length > 0
              ? String(order.shipping_lines[0]?.method_title ?? "") || undefined
              : undefined;
          const customerPhone = order?.billing?.phone ?? undefined;
          const notes = order?.customer_note || undefined;
          const commonOrder = {
            orderNumber,
            fulfillment: row.fulfillment ?? undefined,
            items,
            subtotal: row.subtotal ?? undefined,
            discount: row.discount_total ?? undefined,
            shipping: row.shipping_total ?? undefined,
            tax: row.tax_total ?? undefined,
            total: row.total,
            pickupDate: pickupDate ? String(pickupDate) : undefined,
            pickupTime: pickupTime ? String(pickupTime) : undefined,
            deliveryDate: deliveryDate ? String(deliveryDate) : undefined,
            deliveryTime: deliveryTime ? String(deliveryTime) : undefined,
            shippingAddress,
            shippingMethod,
            policyAcceptedAt: policyAcceptedAt ? String(policyAcceptedAt) : undefined,
          };
          await sendEmail("order-confirmation", customerEmail, {
            ...commonOrder,
            customerName: custName,
          }, `order-confirmation-${orderId}`);
          const ownerEmail = Deno.env.get("OWNER_EMAIL");
          if (ownerEmail) {
            await sendEmail("new-order-owner", ownerEmail, {
              ...commonOrder,
              customerName: row.customer_name ?? undefined,
              customerEmail: customerEmail ?? undefined,
              customerPhone,
              notes,
            }, `new-order-owner-${orderId}`);
          }
        }

        // Status transitions
        if (prevStatus && prevStatus !== newStatus && customerEmail) {
          if (newStatus === "completed") {
            await sendEmail("order-completed", customerEmail, {
              orderNumber,
              customerName: custName,
            }, `status-${orderId}-completed`);
          } else if (newStatus === "ready-for-pickup") {
            await sendEmail("pickup-ready", customerEmail, {
              orderNumber,
              customerName: custName,
            }, `status-${orderId}-ready-for-pickup`);
          } else if (newStatus === "shipped") {
            await sendEmail("order-shipped", customerEmail, {
              orderNumber,
              customerName: custName,
              carrier: row.shipping_carrier ?? undefined,
              trackingNumber: row.shipping_tracking ?? undefined,
              trackingUrl: row.tracking_url ?? undefined,
            }, `status-${orderId}-shipped`);
          } else if (newStatus === "cancelled") {
            await sendEmail("order-cancelled", customerEmail, {
              orderNumber,
              customerName: custName,
              reason: "Your order was cancelled. If this was unexpected, please contact us.",
              refundExpected: !!order?.date_paid,
              refundAmount: order?.date_paid ? row.total : undefined,
              refundMethod: order?.payment_method_title || undefined,
            }, `status-${orderId}-cancelled`);
            await sendEmail("order-cancelled-owner", "owner@internal.local", {
              orderNumber,
              customerName: row.customer_name ?? undefined,
              customerEmail: customerEmail ?? undefined,
              fulfillment: row.fulfillment ?? undefined,
              total: row.total,
              reason: "Cancelled in WooCommerce.",
              cancelledBy: "admin",
            }, `status-${orderId}-cancelled-owner`);
          } else if (newStatus === "refunded") {
            const refundTotal = Math.abs(Number(order?.total ?? row.total) || 0);
            await sendEmail("refund-issued", customerEmail, {
              orderNumber,
              customerName: custName,
              refundAmount: refundTotal || undefined,
              refundMethod: order?.payment_method_title || undefined,
              partial: false,
              reason: "Refund processed for your order.",
            }, `status-${orderId}-refunded`);
            await sendEmail("refund-issued-owner", "owner@internal.local", {
              orderNumber,
              customerName: row.customer_name ?? undefined,
              customerEmail: customerEmail ?? undefined,
              refundAmount: refundTotal || undefined,
              refundMethod: order?.payment_method_title || undefined,
              partial: false,
              reason: "Refunded in WooCommerce.",
              issuedBy: "admin",
            }, `status-${orderId}-refunded-owner`);
          }
        }

        // Tracking-added trigger: if a shipping tracking number was newly added
        // (or changed) — regardless of status transition — send order-shipped
        // so customers get a "your order shipped" email even when the store
        // marks the order "completed" with tracking rather than using a
        // custom "shipped" status.
        if (
          customerEmail &&
          row.shipping_tracking &&
          row.shipping_tracking !== prevTracking
        ) {
          await sendEmail("order-shipped", customerEmail, {
            orderNumber,
            customerName: custName,
            carrier: row.shipping_carrier ?? undefined,
            trackingNumber: row.shipping_tracking ?? undefined,
            trackingUrl: row.tracking_url ?? undefined,
          }, `tracking-${orderId}-${row.shipping_tracking}`);
        }

        // ---- Proactive stock refresh for order line items ----
        // Woo emits product.updated when stock changes from an order, but
        // delivery can lag or be dropped. Refresh each line-item product
        // directly so counts/prices/stock on the storefront reflect the
        // purchase within the same webhook round-trip. Realtime on
        // public.products then pushes the update to open browsers.
        const lineItems = Array.isArray(order?.line_items) ? order.line_items : [];
        const productIds = Array.from(new Set(
          lineItems.map((li: any) => Number(li?.product_id)).filter((n: number) => Number.isFinite(n) && n > 0),
        ));
        const refreshOne = async (pid: number) => {
          try {
            const fresh = await wooReadJson<any>(`/products/${pid}?_ts=${Date.now()}`);
            let variations: any[] = [];
            if (fresh?.type === "variable") {
              const synced = await syncProductVariations(supabase, fresh.id, null);
              variations = synced.variations;
            }
            await supabase.from("products").upsert(mapProduct(fresh, variations), { onConflict: "woo_id" });
          } catch (e) {
            console.warn(`[woo-webhook] post-order product ${pid} refresh failed:`, (e as Error).message);
          }
        };
        const refreshAll = Promise.all(productIds.map(refreshOne));
        // @ts-ignore - EdgeRuntime provided by Supabase edge runtime.
        if (typeof EdgeRuntime !== "undefined" && EdgeRuntime?.waitUntil) {
          // @ts-ignore
          EdgeRuntime.waitUntil(refreshAll);
        } else {
          refreshAll.catch(() => {});
        }
      }
    }

    if (runRow?.id) {
      await supabase.from("sync_runs").update({
        status: "success",
        duration_ms: Date.now() - startedAt,
        finished_at: new Date().toISOString(),
      }).eq("id", runRow.id);
    }
    return json(200, { ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[woo-webhook] error:", message);
    if (runRow?.id) {
      await supabase.from("sync_runs").update({
        status: "error", error_message: message,
        duration_ms: Date.now() - startedAt,
        finished_at: new Date().toISOString(),
      }).eq("id", runRow.id);
    }
    return json(500, { error: message });
  }
});