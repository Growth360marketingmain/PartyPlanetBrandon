import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type LiveStock = { stockQuantity: number | null; stockStatus: string | null };

/**
 * Fetch current stock for the given Woo product ids and refresh on tab focus
 * / visibility change. Previously used a Supabase Realtime channel per PDP,
 * which was billed per subscription-minute and drove ~200 credits/mo of
 * realtime cost with no meaningful UX benefit. Cart / Add-to-Cart flows
 * already re-validate stock server-side.
 */
export function useLiveStock(wooIds: number[]): Record<number, LiveStock> {
  const ids = useMemo(
    () =>
      Array.from(new Set(wooIds.filter((n) => Number.isFinite(n) && n > 0))).sort(
        (a, b) => a - b,
      ),
    [wooIds],
  );
  const idsKey = ids.join(",");
  const [map, setMap] = useState<Record<number, LiveStock>>({});

  useEffect(() => {
    if (ids.length === 0) return;
    let cancelled = false;
    const load = async () => {
      const { data, error } = await supabase
        .from("v_storefront_products")
        .select("woo_id, stock_quantity, stock_status")
        .in("woo_id", ids);
      if (cancelled || error || !data) return;
      const next: Record<number, LiveStock> = {};
      for (const row of data as Array<{
        woo_id: number;
        stock_quantity: number | null;
        stock_status: string | null;
      }>) {
        next[row.woo_id] = {
          stockQuantity:
            typeof row.stock_quantity === "number" ? row.stock_quantity : null,
          stockStatus: row.stock_status ?? null,
        };
      }
      setMap(next);
    };
    load();
    const onFocus = () => {
      if (document.visibilityState === "visible") load();
    };
    window.addEventListener("visibilitychange", onFocus);
    window.addEventListener("focus", onFocus);
    return () => {
      cancelled = true;
      window.removeEventListener("visibilitychange", onFocus);
      window.removeEventListener("focus", onFocus);
    };
    // Only re-subscribe when the ID set actually changes. `ids` itself is a
    // fresh array on every render, so keying off the stable string prevents
    // tearing down & re-creating the realtime channel on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idsKey]);

  return map;
}