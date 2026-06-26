-- Phase 3: per-category sub drill-down overrides.
-- Maps a URL slug (e.g. /shop/birthdays/first-birthday) to a set of
-- normalized taxonomy filters from products_clean so we can present
-- meaningful sub-categories even when Woo's slug is empty/messy.

CREATE TABLE public.category_slug_overrides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  url_slug text NOT NULL UNIQUE,
  parent_department text,              -- matches products_clean.clean_primary_category
  display_name text,
  description text,
  -- Clean taxonomy filters auto-applied when this slug is browsed.
  clean_subcategory text,
  clean_product_type text[] NOT NULL DEFAULT '{}',
  clean_color_family text[] NOT NULL DEFAULT '{}',
  clean_theme text[] NOT NULL DEFAULT '{}',
  clean_occasion text[] NOT NULL DEFAULT '{}',
  clean_character text[] NOT NULL DEFAULT '{}',
  clean_holiday text[] NOT NULL DEFAULT '{}',
  clean_balloon_type text[] NOT NULL DEFAULT '{}',
  clean_balloon_size text[] NOT NULL DEFAULT '{}',
  clean_audience text[] NOT NULL DEFAULT '{}',
  -- 'replace' = ignore Woo slug match entirely, use only the clean filters.
  -- 'augment' = also require the Woo slug overlap (intersection).
  match_mode text NOT NULL DEFAULT 'replace' CHECK (match_mode IN ('replace','augment')),
  enabled boolean NOT NULL DEFAULT true,
  position integer NOT NULL DEFAULT 100,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.category_slug_overrides TO anon, authenticated;
GRANT ALL ON public.category_slug_overrides TO service_role;

ALTER TABLE public.category_slug_overrides ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Overrides readable by everyone"
  ON public.category_slug_overrides FOR SELECT USING (true);

CREATE POLICY "Admins manage overrides"
  ON public.category_slug_overrides FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE INDEX category_slug_overrides_parent_idx
  ON public.category_slug_overrides(parent_department)
  WHERE enabled = true;

CREATE TRIGGER trg_category_slug_overrides_updated
  BEFORE UPDATE ON public.category_slug_overrides
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
