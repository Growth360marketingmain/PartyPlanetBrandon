
CREATE TABLE IF NOT EXISTS public.products_archive_20260505 AS SELECT * FROM public.products;
CREATE TABLE IF NOT EXISTS public.woo_categories_archive_20260505 AS SELECT * FROM public.woo_categories;
CREATE TABLE IF NOT EXISTS public.virtual_product_groups_archive_20260505 AS SELECT * FROM public.virtual_product_groups;
CREATE TABLE IF NOT EXISTS public.virtual_product_options_archive_20260505 AS SELECT * FROM public.virtual_product_options;
CREATE TABLE IF NOT EXISTS public.category_filter_config_archive_20260505 AS SELECT * FROM public.category_filter_config;
CREATE TABLE IF NOT EXISTS public.classification_audit_archive_20260505 AS SELECT * FROM public.classification_audit;
CREATE TABLE IF NOT EXISTS public.classification_review_queue_archive_20260505 AS SELECT * FROM public.classification_review_queue;
CREATE TABLE IF NOT EXISTS public.classification_runs_archive_20260505 AS SELECT * FROM public.classification_runs;
CREATE TABLE IF NOT EXISTS public.normalization_dictionary_archive_20260505 AS SELECT * FROM public.normalization_dictionary;
CREATE TABLE IF NOT EXISTS public.normalization_unmapped_archive_20260505 AS SELECT * FROM public.normalization_unmapped;
CREATE TABLE IF NOT EXISTS public.value_approvals_archive_20260505 AS SELECT * FROM public.value_approvals;
CREATE TABLE IF NOT EXISTS public.sync_state_archive_20260505 AS SELECT * FROM public.sync_state;
CREATE TABLE IF NOT EXISTS public.sync_jobs_archive_20260505 AS SELECT * FROM public.sync_jobs;
CREATE TABLE IF NOT EXISTS public.sync_runs_archive_20260505 AS SELECT * FROM public.sync_runs;

ALTER TABLE public.products_archive_20260505 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.woo_categories_archive_20260505 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.virtual_product_groups_archive_20260505 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.virtual_product_options_archive_20260505 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.category_filter_config_archive_20260505 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classification_audit_archive_20260505 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classification_review_queue_archive_20260505 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classification_runs_archive_20260505 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.normalization_dictionary_archive_20260505 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.normalization_unmapped_archive_20260505 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.value_approvals_archive_20260505 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sync_state_archive_20260505 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sync_jobs_archive_20260505 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sync_runs_archive_20260505 ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
  t text;
  tables text[] := ARRAY[
    'products_archive_20260505','woo_categories_archive_20260505',
    'virtual_product_groups_archive_20260505','virtual_product_options_archive_20260505',
    'category_filter_config_archive_20260505','classification_audit_archive_20260505',
    'classification_review_queue_archive_20260505','classification_runs_archive_20260505',
    'normalization_dictionary_archive_20260505','normalization_unmapped_archive_20260505',
    'value_approvals_archive_20260505','sync_state_archive_20260505',
    'sync_jobs_archive_20260505','sync_runs_archive_20260505'
  ];
BEGIN
  FOREACH t IN ARRAY tables LOOP
    EXECUTE format('CREATE POLICY "Admins can read %I" ON public.%I FOR SELECT USING (has_role(auth.uid(), ''admin''::app_role))', t, t);
  END LOOP;
END $$;
