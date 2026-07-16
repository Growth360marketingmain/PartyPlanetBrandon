import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

/**
 * Subscribes to live changes on `public.products` and `public.woo_categories`.
 * On any change, we clear in-memory list/detail caches and force the listening
 * components to refetch so storefront counts, stock, and metadata stay live.
 */
export function useRealtimeStorefront(onChange: () => void, enabled: boolean = true): void {
  useEffect(() => {
    if (!enabled) return;
    const ch = supabase
      .channel("storefront-live")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "products" },
        () => onChange(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "woo_categories" },
        () => onChange(),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [onChange, enabled]);
}