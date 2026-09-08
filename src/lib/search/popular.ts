import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";

const FALLBACK = [
  "balloons",
  "birthday",
  "halloween costumes",
  "number balloons",
  "baby shower",
  "graduation",
  "helium",
  "pinata",
];

let cache: string[] | null = null;
let inflight: Promise<string[]> | null = null;

export async function fetchPopularSearches(): Promise<string[]> {
  if (cache) return cache;
  if (inflight) return inflight;
  inflight = (async () => {
    try {
      const { data, error } = await supabase.functions.invoke("search-meta", {
        method: "GET",
      });
      const list = (data as { popular?: string[] } | null)?.popular;
      if (error || !Array.isArray(list) || list.length === 0) return FALLBACK;
      cache = list;
      return list;
    } catch {
      return FALLBACK;
    } finally {
      inflight = null;
    }
  })();
  return inflight;
}

/** Fire-and-forget logging of a search term so popular searches stay real. */
export function logSearch(query: string, results?: number): void {
  const q = query.trim();
  if (q.length < 2) return;
  try {
    void supabase.functions.invoke("search-meta", {
      body: { query: q, results: results ?? null },
    });
  } catch {
    /* ignore */
  }
}

export function usePopularSearches(): string[] {
  const [terms, setTerms] = useState<string[]>(cache ?? FALLBACK);
  useEffect(() => {
    let alive = true;
    fetchPopularSearches().then((list) => {
      if (alive) setTerms(list);
    });
    return () => {
      alive = false;
    };
  }, []);
  return terms;
}
