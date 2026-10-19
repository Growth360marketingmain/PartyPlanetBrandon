import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: vi.fn() } }));

import { useBouquetRule } from "@/lib/bouquet-rules";
import { supabase } from "@/integrations/supabase/client";

const lockedBouquetIds = [
  44049, 43786, 44056, 44068, 44072, 44081,
  67431, 67439, 67443, 67441, 67433, 67437, 67435,
  66051, 66053, 66055, 66057, 66043, 66045, 66047, 66049, 44070,
];

describe("All assembled bouquets fulfillment", () => {
  it.each(lockedBouquetIds)("offers local delivery and pickup for product %i", (id) => {
    const { result } = renderHook(() => useBouquetRule(id));
    expect(result.current.rule?.fulfillment_modes).toEqual(["pickup", "delivery"]);
  });

  it.each(lockedBouquetIds)("keeps product %i local-only rather than shippable", (id) => {
    const { result } = renderHook(() => useBouquetRule(id));
    expect(result.current.rule?.require_local_only).toBe(true);
  });

  it("offers delivery and pickup even when a saved rule was pickup-only", async () => {
    vi.mocked(supabase.from).mockReturnValue({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({
        data: { id: "saved-bouquet", woo_product_id: 999999, enabled: true,
          fulfillment_modes: ["pickup"], require_local_only: false },
      }) }) }),
    } as unknown as ReturnType<typeof supabase.from>);
    const { result } = renderHook(() => useBouquetRule(999999));
    await waitFor(() => expect(result.current.rule?.fulfillment_modes).toEqual(["pickup", "delivery"]));
  });

  it("blocks shipping even when a saved bouquet rule allowed it", async () => {
    vi.mocked(supabase.from).mockReturnValue({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({
        data: { id: "saved-bouquet", woo_product_id: 999998, enabled: true,
          fulfillment_modes: ["pickup", "delivery"], require_local_only: false },
      }) }) }),
    } as unknown as ReturnType<typeof supabase.from>);
    const { result } = renderHook(() => useBouquetRule(999998));
    await waitFor(() => expect(result.current.rule?.require_local_only).toBe(true));
  });
});