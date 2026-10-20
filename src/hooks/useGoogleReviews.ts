import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { reviewsAggregate as fallbackAggregate, type Review } from "@/data/reviews";

export type GoogleReview = Review & { photoUrl?: string | null; profileUrl?: string | null };

export type GoogleReviewsData = {
  aggregate: { rating: number; count: number; profileUrl: string };
  reviews: GoogleReview[];
};

// No made-up reviews: until real Google reviews load, show none (count 0).
const FALLBACK: GoogleReviewsData = {
  aggregate: { rating: 0, count: 0, profileUrl: fallbackAggregate.profileUrl },
  reviews: [],
};

const CACHE_KEY = "pp-google-reviews-v3";
const CACHE_TTL = 1000 * 60 * 60; // 1 hour client cache

// Client-side defense in depth: even if a stale server cache slips through,
// drop any review mentioning a blocked term (e.g. wrong company name).
const BLOCKED_PATTERNS: RegExp[] = [/party\s*city/i];
const isBlocked = (text: string) => BLOCKED_PATTERNS.some((re) => re.test(text));

const scrub = (payload: GoogleReviewsData): GoogleReviewsData => ({
  ...payload,
  reviews: (payload.reviews ?? []).filter((r) => !isBlocked(r.text ?? "")),
});

export function useGoogleReviews(): GoogleReviewsData {
  const [data, setData] = useState<GoogleReviewsData>(() => {
    if (typeof window === "undefined") return FALLBACK;
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Date.now() - parsed.at < CACHE_TTL && parsed.payload?.reviews?.length) {
          return scrub(parsed.payload as GoogleReviewsData);
        }
      }
    } catch {}
    return scrub(FALLBACK);
  });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data: res, error } = await supabase.functions.invoke("google-reviews");
        if (cancelled || error || !res?.reviews?.length) return;
        const clean = scrub(res as GoogleReviewsData);
        setData(clean);
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), payload: clean }));
        } catch {}
      } catch {}
    })();
    return () => { cancelled = true; };
  }, []);

  return data;
}