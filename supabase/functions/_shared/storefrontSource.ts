// Storefront reads use the precomputed snapshot table (a flat, indexed copy of
// v_storefront_products kept current by database triggers). The live view is
// an automatic fallback when the snapshot is empty or stale, so a paused
// refresh can never blank the storefront. The view joins three tables per row
// and is far slower, so it must stay the exception.
export const SNAPSHOT_TABLE = "storefront_products";
export const LIVE_VIEW = "v_storefront_products";
const SNAPSHOT_MAX_AGE_MS = 6 * 60 * 60_000;
const SNAPSHOT_CHECK_TTL_MS = 60_000;
let snapshotCheck: { at: number; ok: boolean } | null = null;

export const resolveListSource = async (
  // deno-lint-ignore no-explicit-any
  client: any,
): Promise<string> => {
  if (snapshotCheck && Date.now() - snapshotCheck.at < SNAPSHOT_CHECK_TTL_MS) {
    return snapshotCheck.ok ? SNAPSHOT_TABLE : LIVE_VIEW;
  }
  try {
    const { data, error } = await client
      .from("storefront_snapshot_state")
      .select("refreshed_at,row_count")
      .eq("id", 1)
      .maybeSingle()
      .abortSignal(AbortSignal.timeout(3_000));
    const fresh =
      !error &&
      !!data?.refreshed_at &&
      (data.row_count ?? 0) > 0 &&
      Date.now() - new Date(data.refreshed_at).getTime() < SNAPSHOT_MAX_AGE_MS;
    snapshotCheck = { at: Date.now(), ok: fresh };
    return fresh ? SNAPSHOT_TABLE : LIVE_VIEW;
  } catch {
    snapshotCheck = { at: Date.now(), ok: false };
    return LIVE_VIEW;
  }
};
