import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { reviews as fallbackReviews, reviewsAggregate as fallbackAggregate, type Review } from "@/data/reviews";

export type GoogleReview = Review & { photoUrl?: string | null; profileUrl?: string | null };

export type GoogleReviewsData = {
  aggregate: { rating: number; count: number; profileUrl: string };
  reviews: GoogleReview[];
};

const FALLBACK: GoogleReviewsData = {
  aggregate: fallbackAggregate,
  reviews: fallbackReviews.map((r) => ({ ...r, photoUrl: null, profileUrl: null })),
};

const CACHE_KEY = "pp-google-reviews-v1";
const CACHE_TTL = 1000 * 60 * 60; // 1 hour client cache

export function useGoogleReviews(): GoogleReviewsData {
  const [data, setData] = useState<GoogleReviewsData>(() => {
    if (typeof window === "undefined") return FALLBACK;
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Date.now() - parsed.at < CACHE_TTL && parsed.payload?.reviews?.length) {
          return parsed.payload as GoogleReviewsData;
        }
      }
    } catch {}
    return FALLBACK;
  });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data: res, error } = await supabase.functions.invoke("google-reviews");
        if (cancelled || error || !res?.reviews?.length) return;
        setData(res as GoogleReviewsData);
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), payload: res }));
        } catch {}
      } catch {}
    })();
    return () => { cancelled = true; };
  }, []);

  return data;
}