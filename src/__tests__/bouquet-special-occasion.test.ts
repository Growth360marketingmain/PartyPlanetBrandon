import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: vi.fn() } }));

import { useBouquetRule } from "@/lib/bouquet-rules";

describe("Bouquet #3 topper choices", () => {
  it("loads number balloons alongside super shapes for both sequential topper picks", () => {
    const { result } = renderHook(() => useBouquetRule(44056));
    const rule = result.current.rule;
    expect(rule?.topper_category_slugs).toEqual(["super-shape", "number-balloons"]);
    expect(rule?.topper_count).toBe(2);
    expect(rule?.topper_pick_mode).toBe("sequential");
    expect(rule?.topper_pool_labels).toEqual([
      "Number or super shape #1", "Number or super shape #2",
    ]);
  });
});