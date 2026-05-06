
ALTER TABLE public.bouquet_template_slots
  ADD COLUMN IF NOT EXISTS mask_rx_pct real NOT NULL DEFAULT 50,
  ADD COLUMN IF NOT EXISTS mask_ry_pct real NOT NULL DEFAULT 50,
  ADD COLUMN IF NOT EXISTS mask_cx_pct real NOT NULL DEFAULT 50,
  ADD COLUMN IF NOT EXISTS mask_cy_pct real NOT NULL DEFAULT 50,
  ADD COLUMN IF NOT EXISTS mask_rotation real NOT NULL DEFAULT 0;

ALTER TABLE public.bouquet_templates
  ADD COLUMN IF NOT EXISTS overlay_image_url text;
