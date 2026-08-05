-- Cache for the /api/bin-lookup proxy. binlist.net's free tier rate-limits
-- per source IP, and proxying centralizes every visitor's lookup onto our
-- server's IP (see src/routes/api/bin-lookup/$digits.ts) — so a shared cache
-- of stable outcomes cuts real upstream request volume across all visitors.
CREATE TABLE public.bin_lookup_cache (
  bin text PRIMARY KEY,
  status integer NOT NULL,
  body jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT ALL ON public.bin_lookup_cache TO service_role;

ALTER TABLE public.bin_lookup_cache ENABLE ROW LEVEL SECURITY;

-- Hard cutoff: drop cache entries older than 30 days so BIN data that
-- changes issuer over time doesn't stay stale forever. Invoked by the daily
-- cron route alongside the other purge jobs, but safe to run any time.
CREATE OR REPLACE FUNCTION public.purge_stale_bin_lookup_cache()
RETURNS integer
LANGUAGE plpgsql
AS $$
DECLARE
  v_count integer;
BEGIN
  WITH deleted AS (
    DELETE FROM public.bin_lookup_cache
    WHERE created_at <= now() - interval '30 days'
    RETURNING 1
  )
  SELECT count(*) INTO v_count FROM deleted;
  RETURN v_count;
END;
$$;

GRANT EXECUTE ON FUNCTION public.purge_stale_bin_lookup_cache() TO service_role;
