-- Resend's inbound plan is capped at 100 received emails/day, shared across
-- every temp-email user on this account. Two guardrails against that:
--
-- 1. A durable daily received-count (independent of temp_email_sessions,
--    which gets rows deleted on expiry/cap) so createEmailInbox can refuse
--    new addresses once the shared quota is nearly exhausted, instead of
--    handing out addresses that silently can't receive mail.
-- 2. A per-IP sliding-window limit on address creation, since this is a
--    public no-signup tool — without it, a single script could burn the
--    whole daily quota in seconds and starve every other user.

CREATE TABLE public.email_usage_daily (
  day date PRIMARY KEY,
  received_count integer NOT NULL DEFAULT 0
);

GRANT ALL ON public.email_usage_daily TO service_role;
ALTER TABLE public.email_usage_daily ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.get_email_daily_usage()
RETURNS integer
LANGUAGE sql
STABLE
AS $$
  SELECT COALESCE((SELECT received_count FROM public.email_usage_daily WHERE day = current_date), 0);
$$;

GRANT EXECUTE ON FUNCTION public.get_email_daily_usage() TO service_role;

CREATE TABLE public.email_address_creations (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  ip text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX email_address_creations_ip_created_at_idx
  ON public.email_address_creations (ip, created_at);

GRANT ALL ON public.email_address_creations TO service_role;
ALTER TABLE public.email_address_creations ENABLE ROW LEVEL SECURITY;

-- Atomically checks whether `p_ip` is under its creation limit for the
-- window and, if so, records this attempt. Also opportunistically clears
-- that IP's own rows outside the window so the table doesn't grow
-- unbounded for repeat visitors; purge_stale_email_sessions is the backstop
-- for IPs that never come back.
CREATE OR REPLACE FUNCTION public.check_and_record_email_creation(
  p_ip text,
  p_window_minutes integer,
  p_max_count integer
) RETURNS boolean
LANGUAGE plpgsql
AS $$
DECLARE
  v_count integer;
BEGIN
  DELETE FROM public.email_address_creations
  WHERE ip = p_ip AND created_at <= now() - (p_window_minutes || ' minutes')::interval;

  SELECT count(*) INTO v_count
  FROM public.email_address_creations
  WHERE ip = p_ip;

  IF v_count >= p_max_count THEN
    RETURN false;
  END IF;

  INSERT INTO public.email_address_creations (ip) VALUES (p_ip);
  RETURN true;
END;
$$;

GRANT EXECUTE ON FUNCTION public.check_and_record_email_creation(text, integer, integer) TO service_role;

-- Record a successful inbound delivery against today's durable counter, on
-- top of the existing per-session message_count/cap logic.
CREATE OR REPLACE FUNCTION public.capture_email_message(
  p_token text,
  p_resend_email_id text,
  p_from text,
  p_to text,
  p_subject text,
  p_text text,
  p_html text,
  p_headers jsonb,
  p_attachments jsonb
) RETURNS text
LANGUAGE plpgsql
AS $$
DECLARE
  v_expires_at timestamptz;
  v_message_count integer;
BEGIN
  SELECT expires_at, message_count INTO v_expires_at, v_message_count
  FROM public.temp_email_sessions
  WHERE token = p_token
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN 'not_found';
  END IF;

  IF v_expires_at <= now() THEN
    RETURN 'expired';
  END IF;

  IF v_message_count >= 15 THEN
    RETURN 'capped';
  END IF;

  INSERT INTO public.temp_email_messages
    (token, resend_email_id, from_address, to_address, subject, text_body, html_body, headers, attachments)
  VALUES
    (p_token, p_resend_email_id, p_from, p_to, p_subject, p_text, p_html, p_headers, p_attachments)
  ON CONFLICT (resend_email_id) DO NOTHING;

  IF NOT FOUND THEN
    RETURN 'duplicate';
  END IF;

  UPDATE public.temp_email_sessions
  SET message_count = message_count + 1
  WHERE token = p_token;

  INSERT INTO public.email_usage_daily (day, received_count)
  VALUES (current_date, 1)
  ON CONFLICT (day) DO UPDATE SET received_count = public.email_usage_daily.received_count + 1;

  RETURN 'ok';
END;
$$;

-- Backstop cleanup: also sweeps email_address_creations rows old enough
-- that no rate-limit window could still reference them. email_usage_daily
-- is left alone — one row per day is negligible and it's useful history.
CREATE OR REPLACE FUNCTION public.purge_stale_email_sessions()
RETURNS integer
LANGUAGE plpgsql
AS $$
DECLARE
  v_count integer;
BEGIN
  DELETE FROM public.email_address_creations
  WHERE created_at <= now() - interval '24 hours';

  WITH deleted AS (
    DELETE FROM public.temp_email_sessions
    WHERE expires_at <= now() OR message_count >= 15
    RETURNING 1
  )
  SELECT count(*) INTO v_count FROM deleted;
  RETURN v_count;
END;
$$;
