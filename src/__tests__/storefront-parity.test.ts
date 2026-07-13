/**
 * Woo vs storefront parity regression.
 *
 * This test invokes the deployed `parity-check` edge function (which is what
 * runs automatically after every webhook/sync) and asserts that no drift is
 * reported. Because parity-check is admin/service-role guarded, the test
 * needs one of:
 *   - PARITY_CHECK_URL  (defaults to the project preview URL)
 *   - PARITY_CHECK_TOKEN (a service-role or WOO_SYNC_SECRET value passed as
 *     the appropriate header)
 *
 * When the token is not present in the environment the test is skipped
 * instead of failing so CI without secrets stays green.
 */
import { describe, it, expect } from "vitest";

const PROJECT_URL =
  process.env.PARITY_CHECK_URL ??
  "https://reqbruiygikwbtduuxpw.supabase.co/functions/v1/parity-check";
const TOKEN = process.env.PARITY_CHECK_TOKEN ?? "";
const HEADER = (process.env.PARITY_CHECK_HEADER ?? "authorization").toLowerCase();

const hasCreds = TOKEN.length > 0;

describe("Woo vs storefront parity", () => {
  it.runIf(hasCreds)("has no drift after the most recent sync", async () => {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    headers[HEADER] = HEADER === "authorization" ? `Bearer ${TOKEN}` : TOKEN;

    const res = await fetch(PROJECT_URL, {
      method: "POST",
      headers,
      body: JSON.stringify({ source: "vitest" }),
    });
    const body = await res.json();
    expect(res.status, JSON.stringify(body)).toBe(200);
    expect(body.ok, JSON.stringify(body.discrepancies)).toBe(true);

    const d = body.discrepancies ?? {};
    expect(d.missing_locally ?? 0).toBe(0);
    expect(d.extra_locally ?? 0).toBe(0);
    expect(d.visibility_mismatch ?? 0).toBe(0);
    expect(d.categories_flagged ?? 0).toBe(0);
  }, 180_000);
});