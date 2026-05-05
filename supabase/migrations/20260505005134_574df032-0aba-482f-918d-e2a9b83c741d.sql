-- Review queue for products where classification confidence is too low to auto-apply
CREATE TABLE IF NOT EXISTS public.classification_review_queue (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  woo_id bigint NOT NULL,
  product_name text NOT NULL,
  current_categories jsonb NOT NULL DEFAULT '[]'::jsonb,
  current_tags jsonb NOT NULL DEFAULT '[]'::jsonb,
  current_attributes jsonb NOT NULL DEFAULT '[]'::jsonb,
  proposed_derived_slugs jsonb NOT NULL DEFAULT '[]'::jsonb,
  proposed_attributes jsonb NOT NULL DEFAULT '{}'::jsonb,
  reasons jsonb NOT NULL DEFAULT '[]'::jsonb,
  confidence numeric NOT NULL DEFAULT 0,
  ai_used boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'pending',
  source text NOT NULL DEFAULT 'apply',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (woo_id)
);

ALTER TABLE public.classification_review_queue ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage review queue"
  ON public.classification_review_queue
  FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE INDEX IF NOT EXISTS idx_review_queue_status ON public.classification_review_queue (status);
CREATE INDEX IF NOT EXISTS idx_review_queue_confidence ON public.classification_review_queue (confidence);