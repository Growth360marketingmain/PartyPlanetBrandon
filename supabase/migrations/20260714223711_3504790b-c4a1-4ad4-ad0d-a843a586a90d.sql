CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'process-woo-finalization') THEN
    PERFORM cron.unschedule('process-woo-finalization');
  END IF;
END $$;

SELECT cron.schedule(
  'process-woo-finalization',
  '20 seconds',
  $$
  SELECT net.http_post(
    url := 'https://reqbruiygikwbtduuxpw.supabase.co/functions/v1/process-woo-finalization',
    headers := jsonb_build_object('Content-Type', 'application/json'),
    body := '{}'::jsonb,
    timeout_milliseconds := 10000
  );
  $$
);