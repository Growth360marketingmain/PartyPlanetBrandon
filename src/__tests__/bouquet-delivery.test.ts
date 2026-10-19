import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: vi.fn() } }));

import { useBouquetRule } from "@/lib/bouquet-rules";

describe("#19 Bouquet E fulfillment", () => {
  it("offers local delivery and pickup for product 67433", () => {
    const { result } = renderHook(() => useBouquetRule(67433));
    expect(result.current.rule?.fulfillment_modes).toEqual(["pickup", "delivery"]);
  });

  it("keeps the assembled bouquet local-only rather than shippable", () => {
    const { result } = renderHook(() => useBouquetRule(67433));
    expect(result.current.rule?.require_local_only).toBe(true);
  });
});