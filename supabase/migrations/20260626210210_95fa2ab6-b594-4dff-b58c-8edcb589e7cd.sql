
-- ============================================================
-- Category Coverage System — Phase 1 + 2
-- ============================================================

-- 1) category_aliases ----------------------------------------
CREATE TABLE IF NOT EXISTS public.category_aliases (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id        bigint NOT NULL REFERENCES public.woo_categories(id) ON DELETE CASCADE,
  alias_term         text   NOT NULL,
  match_type         text   NOT NULL DEFAULT 'contains'
                       CHECK (match_type IN ('exact','contains','regex','tag')),
  confidence_weight  numeric NOT NULL DEFAULT 0.7,
  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_category_alias
  ON public.category_aliases (category_id, lower(alias_term));
CREATE INDEX IF NOT EXISTS idx_category_aliases_term
  ON public.category_aliases (lower(alias_term));

GRANT SELECT ON public.category_aliases TO anon, authenticated;
GRANT ALL ON public.category_aliases TO service_role;
ALTER TABLE public.category_aliases ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Aliases readable by everyone"
  ON public.category_aliases FOR SELECT USING (true);
CREATE POLICY "Aliases writable by admins"
  ON public.category_aliases FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin'))
  WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE TRIGGER trg_category_aliases_updated
  BEFORE UPDATE ON public.category_aliases
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2) product_category_assignments ----------------------------
CREATE TABLE IF NOT EXISTS public.product_category_assignments (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  woo_product_id      bigint NOT NULL,
  category_id         bigint NOT NULL REFERENCES public.woo_categories(id) ON DELETE CASCADE,
  assignment_type     text NOT NULL DEFAULT 'secondary'
                        CHECK (assignment_type IN ('primary','secondary','seasonal','theme','color','product_type')),
  assignment_source   text NOT NULL DEFAULT 'rule'
                        CHECK (assignment_source IN ('manual','rule','alias','raw_woo','ai_assisted')),
  confidence_score    numeric NOT NULL DEFAULT 0.5,
  approved            boolean NOT NULL DEFAULT false,
  needs_review        boolean NOT NULL DEFAULT true,
  manual_override     boolean NOT NULL DEFAULT false,
  review_reason       text,
  created_at          timestamptz NOT NULL DEFAULT now(),
  updated_at          timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_pca_product_cat
  ON public.product_category_assignments (woo_product_id, category_id);
CREATE INDEX IF NOT EXISTS idx_pca_category    ON public.product_category_assignments (category_id);
CREATE INDEX IF NOT EXISTS idx_pca_product     ON public.product_category_assignments (woo_product_id);
CREATE INDEX IF NOT EXISTS idx_pca_review      ON public.product_category_assignments (needs_review) WHERE needs_review;

GRANT SELECT ON public.product_category_assignments TO anon, authenticated;
GRANT ALL    ON public.product_category_assignments TO service_role;
ALTER TABLE public.product_category_assignments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Assignments readable by everyone"
  ON public.product_category_assignments FOR SELECT USING (true);
CREATE POLICY "Assignments writable by admins"
  ON public.product_category_assignments FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin'))
  WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE TRIGGER trg_pca_updated
  BEFORE UPDATE ON public.product_category_assignments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3) category_coverage ---------------------------------------
CREATE TABLE IF NOT EXISTS public.category_coverage (
  category_id                bigint PRIMARY KEY REFERENCES public.woo_categories(id) ON DELETE CASCADE,
  category_name              text   NOT NULL DEFAULT '',
  category_path              text   NOT NULL DEFAULT '',
  product_count              integer NOT NULL DEFAULT 0,
  visible_on_frontend        boolean NOT NULL DEFAULT true,
  visible_in_main_nav        boolean NOT NULL DEFAULT true,
  visible_in_mega_menu       boolean NOT NULL DEFAULT true,
  force_visible              boolean NOT NULL DEFAULT false,
  force_hidden               boolean NOT NULL DEFAULT false,
  minimum_products_required  integer NOT NULL DEFAULT 1,
  status                     text   NOT NULL DEFAULT 'empty'
                               CHECK (status IN ('good','low_coverage','empty','hidden','needs_review')),
  last_checked_at            timestamptz NOT NULL DEFAULT now(),
  created_at                 timestamptz NOT NULL DEFAULT now(),
  updated_at                 timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_coverage_visible ON public.category_coverage (visible_on_frontend);
CREATE INDEX IF NOT EXISTS idx_coverage_status  ON public.category_coverage (status);

GRANT SELECT ON public.category_coverage TO anon, authenticated;
GRANT ALL    ON public.category_coverage TO service_role;
ALTER TABLE public.category_coverage ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Coverage readable by everyone"
  ON public.category_coverage FOR SELECT USING (true);
CREATE POLICY "Coverage writable by admins"
  ON public.category_coverage FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin'))
  WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE TRIGGER trg_coverage_updated
  BEFORE UPDATE ON public.category_coverage
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 4) refresh_category_coverage() ------------------------------
CREATE OR REPLACE FUNCTION public.refresh_category_coverage()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  n int := 0;
BEGIN
  INSERT INTO public.category_coverage (category_id, category_name, category_path)
  SELECT id, name, array_to_string(array_append(ancestor_names, name), ' > ')
    FROM public.woo_categories
  ON CONFLICT (category_id) DO UPDATE
    SET category_name = EXCLUDED.category_name,
        category_path = EXCLUDED.category_path;

  WITH counts AS (
    SELECT c.id AS category_id,
           COUNT(DISTINCT p.woo_id)::int AS cnt
      FROM public.woo_categories c
      LEFT JOIN public.products p
        ON p.status = 'publish'
       AND p.catalog_visibility IN ('visible','catalog')
       AND p.stock_status = 'instock'
       AND (
         c.id = ANY(p.category_ids)
         OR EXISTS (
           SELECT 1 FROM public.woo_categories cc
            WHERE cc.id = ANY(p.category_ids)
              AND c.id = ANY(cc.ancestor_ids)
         )
         OR EXISTS (
           SELECT 1 FROM public.product_category_assignments a
            WHERE a.woo_product_id = p.woo_id
              AND a.category_id = c.id
              AND a.approved = true
         )
       )
     GROUP BY c.id
  )
  UPDATE public.category_coverage cov
     SET product_count = COALESCE(counts.cnt, 0),
         status = CASE
           WHEN cov.force_hidden THEN 'hidden'
           WHEN COALESCE(counts.cnt,0) = 0 THEN 'empty'
           WHEN COALESCE(counts.cnt,0) < 3 THEN 'low_coverage'
           ELSE 'good'
         END,
         visible_on_frontend = CASE
           WHEN cov.force_visible THEN true
           WHEN cov.force_hidden  THEN false
           ELSE COALESCE(counts.cnt,0) >= cov.minimum_products_required
         END,
         visible_in_mega_menu = CASE
           WHEN cov.force_visible THEN true
           WHEN cov.force_hidden  THEN false
           ELSE COALESCE(counts.cnt,0) >= GREATEST(3, cov.minimum_products_required)
         END,
         visible_in_main_nav = CASE
           WHEN cov.force_visible THEN true
           WHEN cov.force_hidden  THEN false
           ELSE COALESCE(counts.cnt,0) >= GREATEST(5, cov.minimum_products_required)
         END,
         last_checked_at = now()
    FROM counts
   WHERE counts.category_id = cov.category_id;

  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n;
END;
$$;

-- 5) suggest_products_for_category() --------------------------
CREATE OR REPLACE FUNCTION public.suggest_products_for_category(
  _category_id bigint,
  _limit int DEFAULT 50
)
RETURNS TABLE (
  woo_product_id bigint,
  name text,
  score numeric,
  matched_terms text[]
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  cat record;
BEGIN
  SELECT * INTO cat FROM public.woo_categories WHERE id = _category_id;
  IF NOT FOUND THEN RETURN; END IF;

  RETURN QUERY
  WITH alias_terms AS (
    SELECT lower(alias_term) AS term, confidence_weight AS w
      FROM public.category_aliases WHERE category_id = _category_id
    UNION
    SELECT lower(cat.name), 0.6
    UNION
    SELECT lower(cat.slug), 0.5
  ),
  candidates AS (
    SELECT p.woo_id, p.name,
           SUM(t.w) AS score,
           array_agg(DISTINCT t.term) AS matched_terms
      FROM public.products p
      JOIN alias_terms t
        ON lower(p.name)             LIKE '%'||t.term||'%'
        OR lower(coalesce(p.short_description,'')) LIKE '%'||t.term||'%'
        OR EXISTS (SELECT 1 FROM unnest(p.tags_norm) tg WHERE lower(tg) LIKE '%'||t.term||'%')
     WHERE p.status='publish'
       AND p.catalog_visibility IN ('visible','catalog')
       AND p.stock_status = 'instock'
       AND NOT EXISTS (
         SELECT 1 FROM public.product_category_assignments a
          WHERE a.woo_product_id = p.woo_id
            AND a.category_id = _category_id
       )
       AND NOT (_category_id = ANY(p.category_ids))
     GROUP BY p.woo_id, p.name
  )
  SELECT woo_id, name, score, matched_terms
    FROM candidates
   ORDER BY score DESC, name
   LIMIT _limit;
END;
$$;

-- 6) Bootstrap coverage rows + first refresh ------------------
SELECT public.refresh_category_coverage();

-- 7) Seed common aliases for high-value categories ------------
-- (idempotent insert; category lookup by slug)
INSERT INTO public.category_aliases (category_id, alias_term, match_type, confidence_weight)
SELECT c.id, a.term, 'contains', a.w
FROM public.woo_categories c
JOIN (VALUES
  ('foil-balloons',     'mylar',           0.9),
  ('foil-balloons',     'supershape',      0.9),
  ('foil-balloons',     'orbz',            0.8),
  ('foil-balloons',     '18 inch',         0.5),
  ('latex-balloons',    'tuftex',          0.9),
  ('latex-balloons',    'balloonia',       0.9),
  ('latex-balloons',    '11 inch latex',   0.9),
  ('number-balloons',   'number',          0.7),
  ('letter-balloons',   'letter balloon',  0.9),
  ('balloon-weights',   'balloon weight',  0.95),
  ('table-covers',      'tablecloth',      0.95),
  ('table-covers',      'tablecover',      0.95),
  ('table-covers',      'table cloth',     0.95),
  ('table-covers',      'plastic table',   0.7),
  ('wigs',              'wig',             0.95),
  ('wigs',              'beard',           0.7),
  ('wigs',              'mustache',        0.7),
  ('masks',             'mask',            0.9),
  ('masks',             'masquerade',      0.9),
  ('plates',            'plate',           0.95),
  ('napkins',           'napkin',          0.95),
  ('cups',              'cup',             0.9),
  ('cups',              'tumbler',         0.8),
  ('fourth-of-july',    '4th of july',     0.95),
  ('fourth-of-july',    'fourth of july',  0.95),
  ('fourth-of-july',    'patriotic',       0.9),
  ('fourth-of-july',    'red white blue',  0.9),
  ('fourth-of-july',    'stars and stripes', 0.95),
  ('fourth-of-july',    'american flag',   0.95),
  ('fourth-of-july',    'usa',             0.6),
  ('football',          'football',        0.95),
  ('football',          'touchdown',       0.9),
  ('football',          'nfl',             0.9),
  ('football',          'game day',        0.8),
  ('superhero',         'superhero',       0.95),
  ('superhero',         'super hero',      0.95),
  ('superhero',         'marvel',          0.9),
  ('superhero',         'dc comics',       0.9),
  ('superhero',         'spider',          0.7),
  ('superhero',         'batman',          0.9),
  ('beach-tropical',    'tropical',        0.9),
  ('beach-tropical',    'luau',            0.9),
  ('beach-tropical',    'hawaiian',        0.9),
  ('beach-tropical',    'flamingo',        0.7),
  ('horror-scary',      'horror',          0.95),
  ('horror-scary',      'zombie',          0.9),
  ('horror-scary',      'vampire',         0.9),
  ('horror-scary',      'witch',           0.85),
  ('horror-scary',      'skeleton',        0.9),
  ('horror-scary',      'ghost',           0.85),
  ('western',           'western',         0.95),
  ('western',           'cowboy',          0.9),
  ('western',           'sheriff',         0.85),
  ('mardi-gras',        'mardi gras',      0.95),
  ('mardi-gras',        'masquerade',      0.7)
) AS a(slug, term, w) ON c.slug = a.slug
ON CONFLICT (category_id, lower(alias_term)) DO NOTHING;
