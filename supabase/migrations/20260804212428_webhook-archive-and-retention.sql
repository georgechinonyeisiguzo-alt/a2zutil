-- Webhook receiver: active -> archived -> (downloaded | hard-cutoff purge) lifecycle.
-- Active window is now 7 days (was 24h). Inboxes also archive early once they hit
-- 100 captured requests, whichever comes first.

ALTER TABLE public.webhook_sessions
  ALTER COLUMN expires_at SET DEFAULT (now() + interval '7 days'),
  ADD COLUMN request_count integer NOT NULL DEFAULT 0,
  ADD COLUMN downloaded_at timestamptz;

-- Atomically accept-or-reject an incoming webhook delivery against the
-- 7-day / 100-request cap, incrementing the counter in the same row lock
-- so concurrent deliveries can't race past the cap.
CREATE OR REPLACE FUNCTION public.capture_webhook_request(
  p_token text,
  p_method text,
  p_path text,
  p_query text,
  p_headers jsonb,
  p_body text,
  p_source_ip text
) RETURNS text
LANGUAGE plpgsql
AS $$
DECLARE
  v_expires_at timestamptz;
  v_request_count integer;
BEGIN
  SELECT expires_at, request_count INTO v_expires_at, v_request_count
  FROM public.webhook_sessions
  WHERE token = p_token
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN 'not_found';
  END IF;

  IF v_expires_at <= now() THEN
    RETURN 'expired';
  END IF;

  IF v_request_count >= 100 THEN
    RETURN 'capped';
  END IF;

  INSERT INTO public.webhook_requests (token, method, path, query, headers, body, source_ip)
  VALUES (p_token, p_method, p_path, p_query, p_headers, p_body, p_source_ip);

  UPDATE public.webhook_sessions
  SET request_count = request_count + 1
  WHERE token = p_token;

  RETURN 'ok';
END;
$$;

GRANT EXECUTE ON FUNCTION public.capture_webhook_request(text, text, text, text, jsonb, text, text) TO service_role;

-- One-time retrieval: claims the inbox (if not already downloaded) and
-- returns-and-deletes its captured requests in the same statement, so a
-- retry or a second visitor can never receive the data twice.
CREATE OR REPLACE FUNCTION public.download_webhook_inbox(p_token text)
RETURNS SETOF public.webhook_requests
LANGUAGE plpgsql
AS $$
DECLARE
  v_claimed boolean := false;
BEGIN
  UPDATE public.webhook_sessions
  SET downloaded_at = now()
  WHERE token = p_token AND downloaded_at IS NULL
  RETURNING true INTO v_claimed;

  IF NOT v_claimed THEN
    RETURN;
  END IF;

  RETURN QUERY
  DELETE FROM public.webhook_requests WHERE token = p_token RETURNING *;
END;
$$;

GRANT EXECUTE ON FUNCTION public.download_webhook_inbox(text) TO service_role;

-- Hard cutoff: purge sessions (and cascade their requests) 30 days after
-- their active window ended, whether or not anyone ever downloaded them.
-- Invoked by the daily cron route, but safe to run any time.
CREATE OR REPLACE FUNCTION public.purge_stale_webhook_sessions()
RETURNS integer
LANGUAGE plpgsql
AS $$
DECLARE
  v_count integer;
BEGIN
  WITH deleted AS (
    DELETE FROM public.webhook_sessions
    WHERE expires_at <= now() - interval '30 days'
    RETURNING 1
  )
  SELECT count(*) INTO v_count FROM deleted;
  RETURN v_count;
END;
$$;

GRANT EXECUTE ON FUNCTION public.purge_stale_webhook_sessions() TO service_role;
