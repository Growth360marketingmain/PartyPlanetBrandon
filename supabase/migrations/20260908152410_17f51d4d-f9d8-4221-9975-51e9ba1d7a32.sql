ALTER TABLE public.sync_state
  ADD COLUMN IF NOT EXISTS fingerprint_page integer NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS fingerprint_last_at timestamptz,
  ADD COLUMN IF NOT EXISTS fingerprint_cycle_started_at timestamptz,
  ADD COLUMN IF NOT EXISTS fingerprint_total_pages integer,
  ADD COLUMN IF NOT EXISTS fingerprint_dirty_last integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS full_cycle_completed_at timestamptz,
  ADD COLUMN IF NOT EXISTS quarantined_pages integer[] NOT NULL DEFAULT '{}'::integer[];