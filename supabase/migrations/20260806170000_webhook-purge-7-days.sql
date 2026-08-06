-- Shorten the webhook hard-cutoff purge window from 30 days to 7 days past
-- expiry, so unclaimed session data doesn't outlive the disclosed retention
-- period on the webhook page.
CREATE OR REPLACE FUNCTION public.purge_stale_webhook_sessions()
RETURNS integer
LANGUAGE plpgsql
AS $$
DECLARE
  v_count integer;
BEGIN
  WITH deleted AS (
    DELETE FROM public.webhook_sessions
    WHERE expires_at <= now() - interval '7 days'
    RETURNING 1
  )
  SELECT count(*) INTO v_count FROM deleted;
  RETURN v_count;
END;
$$;

GRANT EXECUTE ON FUNCTION public.purge_stale_webhook_sessions() TO service_role;
