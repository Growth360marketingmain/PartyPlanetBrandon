
-- Backfill size_group for Mylar/Foil products into curated buckets.
-- Standard 15-18, SuperShape 19-34, Jumbo 35-43, Jumbo Plus 44+.
WITH parsed AS (
  SELECT
    id,
    GREATEST(
      COALESCE((regexp_match(name, '(\d{2,3})\s*(?:"|''|in\b|inch)', 'i'))[1]::int, 0),
      COALESCE((SELECT MAX(NULLIF(regexp_replace(s, '[^0-9]', '', 'g'), '')::int)
                FROM unnest(size_norm) s
                WHERE s ~* 'inch'), 0)
    ) AS inches
  FROM products
  WHERE 'mylar' = ANY(category_slugs) OR 'foil' = ANY(category_slugs)
)
UPDATE products p SET size_group = CASE
  WHEN parsed.inches BETWEEN 15 AND 18 THEN 'Standard'
  WHEN parsed.inches BETWEEN 19 AND 34 THEN 'SuperShape'
  WHEN parsed.inches BETWEEN 35 AND 43 THEN 'Jumbo'
  WHEN parsed.inches >= 44 THEN 'Jumbo Plus'
  ELSE p.size_group
END
FROM parsed
WHERE p.id = parsed.id AND parsed.inches > 0;

-- Add the Mylar filter facet rows so the storefront actually surfaces them.
INSERT INTO category_filter_config (category_slug, applies_to_root, facet_key, facet_label, display, position, enabled, options)
VALUES
  ('mylar', NULL, 'size_group', 'Size', 'chips', 20, true, '{}'),
  ('mylar', NULL, 'theme',      'Theme','chips', 30, true, '{}'),
  ('mylar', NULL, 'price',      'Price','range', 40, true, '{}'),
  ('foil',  NULL, 'size_group', 'Size', 'chips', 20, true, '{}'),
  ('foil',  NULL, 'theme',      'Theme','chips', 30, true, '{}'),
  ('foil',  NULL, 'price',      'Price','range', 40, true, '{}')
ON CONFLICT DO NOTHING;
