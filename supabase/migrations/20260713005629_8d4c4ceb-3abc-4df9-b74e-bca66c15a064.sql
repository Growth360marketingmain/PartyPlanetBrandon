-- Remove legacy classification, virtual-group, and category-coverage tables
-- and helper RPCs. Woo is now the sole source of truth for products,
-- categories, and counts; nothing in the app reads these anymore.

DROP FUNCTION IF EXISTS public.refresh_category_coverage() CASCADE;
DROP FUNCTION IF EXISTS public.suggest_products_for_category(bigint, integer) CASCADE;
DROP FUNCTION IF EXISTS public.apply_product_overrides(bigint) CASCADE;

DROP TABLE IF EXISTS public.product_filter_overrides CASCADE;
DROP TABLE IF EXISTS public.product_category_assignments CASCADE;
DROP TABLE IF EXISTS public.category_slug_overrides CASCADE;
DROP TABLE IF EXISTS public.category_aliases CASCADE;
DROP TABLE IF EXISTS public.category_coverage CASCADE;
DROP TABLE IF EXISTS public.virtual_product_options CASCADE;
DROP TABLE IF EXISTS public.virtual_product_groups CASCADE;
DROP TABLE IF EXISTS public.classification_audit CASCADE;
DROP TABLE IF EXISTS public.classification_review_queue CASCADE;
DROP TABLE IF EXISTS public.classification_rules CASCADE;
DROP TABLE IF EXISTS public.classification_runs CASCADE;
DROP TABLE IF EXISTS public.value_approvals CASCADE;

-- One-off archive snapshots taken during earlier cleanup; safe to drop.
DROP TABLE IF EXISTS public.category_filter_config_archive_20260505 CASCADE;
DROP TABLE IF EXISTS public.classification_audit_archive_20260505 CASCADE;
DROP TABLE IF EXISTS public.classification_review_queue_archive_20260505 CASCADE;
DROP TABLE IF EXISTS public.classification_runs_archive_20260505 CASCADE;
DROP TABLE IF EXISTS public.normalization_dictionary_archive_20260505 CASCADE;
DROP TABLE IF EXISTS public.normalization_unmapped_archive_20260505 CASCADE;
DROP TABLE IF EXISTS public.products_archive_20260505 CASCADE;
DROP TABLE IF EXISTS public.sync_jobs_archive_20260505 CASCADE;
DROP TABLE IF EXISTS public.sync_runs_archive_20260505 CASCADE;
DROP TABLE IF EXISTS public.sync_state_archive_20260505 CASCADE;
DROP TABLE IF EXISTS public.value_approvals_archive_20260505 CASCADE;
DROP TABLE IF EXISTS public.virtual_product_groups_archive_20260505 CASCADE;
DROP TABLE IF EXISTS public.virtual_product_options_archive_20260505 CASCADE;
DROP TABLE IF EXISTS public.woo_categories_archive_20260505 CASCADE;
