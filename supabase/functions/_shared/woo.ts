// Helper for calling the WooCommerce REST API via the Lovable connector gateway.

const GATEWAY_URL = "https://connector-gateway.lovable.dev/woocommerce";

function requireEnv(key: string): string {
  const v = Deno.env.get(key);
  if (!v) throw new Error(`${key} is not configured`);
  return v;
}

export async function wooFetch(
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  const LOVABLE_API_KEY = requireEnv("LOVABLE_API_KEY");
  const WOOCOMMERCE_API_KEY = requireEnv("WOOCOMMERCE_API_KEY");
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return fetch(`${GATEWAY_URL}${cleanPath}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
      Authorization: `Bearer ${LOVABLE_API_KEY}`,
      "X-Connection-Api-Key": WOOCOMMERCE_API_KEY,
    },
  });
}

export async function wooJson<T = any>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const res = await wooFetch(path, init);
  const contentType = res.headers.get("content-type") ?? "";
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`Woo API ${path} ${res.status}: ${text.slice(0, 500)}`);
  }
  if (!contentType.includes("application/json")) {
    throw new Error(
      `Woo API ${path} returned non-JSON ct=${contentType || "none"}: ${text.slice(0, 500)}`,
    );
  }
  try {
    return JSON.parse(text) as T;
  } catch (error) {
    throw new Error(
      `Woo API ${path} JSON parse failed: ${(error as Error).message}: ${text.slice(0, 500)}`,
    );
  }
}