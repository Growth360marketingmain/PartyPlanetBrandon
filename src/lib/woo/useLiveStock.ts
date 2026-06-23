import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type LiveStock = { stockQuantity: number | null; stockStatus: string | null };

/**
 * Subscribe to Supabase Realtime updates on `products.stock_quantity` /
 * `stock_status` for the given Woo product ids. Whenever the WooCommerce
 * webhook updates a row, the corresponding entry in the returned map flips
 * within ~1s — no refresh required.
 *
 * Pass numeric Woo ids (skip virtual-group synthetic ids).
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
    const channel = supabase
      .channel(`stock:${idsKey}:${Math.random().toString(36).slice(2)}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "products",
          filter: `woo_id=in.(${ids.join(",")})`,
        },
        (payload: any) => {
          const row = payload?.new;
          if (!row?.woo_id) return;
          setMap((prev) => ({
            ...prev,
            [row.woo_id]: {
              stockQuantity:
                typeof row.stock_quantity === "number" ? row.stock_quantity : null,
              stockStatus: row.stock_status ?? null,
            },
          }));
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [idsKey, ids]);

  return map;
}