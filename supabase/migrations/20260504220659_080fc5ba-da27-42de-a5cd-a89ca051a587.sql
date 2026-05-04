SELECT net.http_post(
  url := 'https://reqbruiygikwbtduuxpw.supabase.co/functions/v1/woo-sync?kind=full',
  headers := jsonb_build_object('Content-Type','application/json'),
  timeout_milliseconds := 120000
);