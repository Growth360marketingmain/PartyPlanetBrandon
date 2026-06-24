DO $$ BEGIN
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.sync_state; EXCEPTION WHEN duplicate_object THEN NULL; END;
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.sync_runs; EXCEPTION WHEN duplicate_object THEN NULL; END;
END $$;
ALTER TABLE public.sync_state REPLICA IDENTITY FULL;
ALTER TABLE public.sync_runs REPLICA IDENTITY FULL;