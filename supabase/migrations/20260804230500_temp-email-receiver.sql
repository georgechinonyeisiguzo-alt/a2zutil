-- Temp email receiver: same active -> archived -> (downloaded | hard-cutoff purge)
-- lifecycle as the webhook receiver (see 20260804212428_webhook-archive-and-retention.sql),
-- applied to inbound email instead of inbound HTTP requests.

CREATE TABLE public.temp_email_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '7 days'),
  message_count integer NOT NULL DEFAULT 0,
  downloaded_at timestamptz
);

CREATE TABLE public.temp_email_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token text NOT NULL REFERENCES public.temp_email_sessions(token) ON DELETE CASCADE,
  resend_email_id text NOT NULL UNIQUE,
  from_address text NOT NULL DEFAULT '',
  to_address text NOT NULL DEFAULT '',
  subject text NOT NULL DEFAULT '',
  text_body text,
  html_body text,
  headers jsonb NOT NULL DEFAULT '{}'::jsonb,
  attachments jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX temp_email_messages_token_created_idx ON public.temp_email_messages (token, created_at DESC);

GRANT ALL ON public.temp_email_sessions TO service_role;
GRANT ALL ON public.temp_email_messages TO service_role;

ALTER TABLE public.temp_email_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.temp_email_messages ENABLE ROW LEVEL SECURITY;

-- Atomically accept-or-reject an inbound email against the 7-day / 100-message
-- cap, incrementing the counter in the same row lock so concurrent deliveries
-- can't race past the cap. resend_email_id is unique, so a webhook retry for
-- an already-captured message is a no-op (idempotent) rather than a duplicate.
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

  IF v_message_count >= 100 THEN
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

  RETURN 'ok';
END;
$$;

GRANT EXECUTE ON FUNCTION public.capture_email_message(text, text, text, text, text, text, text, jsonb, jsonb) TO service_role;

-- One-time retrieval: claims the inbox (if not already downloaded) and
-- returns-and-deletes its captured messages in the same statement, so a
-- retry or a second visitor can never receive the data twice.
CREATE OR REPLACE FUNCTION public.download_email_inbox(p_token text)
RETURNS SETOF public.temp_email_messages
LANGUAGE plpgsql
AS $$
DECLARE
  v_claimed boolean := false;
BEGIN
  UPDATE public.temp_email_sessions
  SET downloaded_at = now()
  WHERE token = p_token AND downloaded_at IS NULL
  RETURNING true INTO v_claimed;

  IF NOT v_claimed THEN
    RETURN;
  END IF;

  RETURN QUERY
  DELETE FROM public.temp_email_messages WHERE token = p_token RETURNING *;
END;
$$;

GRANT EXECUTE ON FUNCTION public.download_email_inbox(text) TO service_role;

-- Hard cutoff: purge sessions (and cascade their messages) 30 days after
-- their active window ended, whether or not anyone ever downloaded them.
CREATE OR REPLACE FUNCTION public.purge_stale_email_sessions()
RETURNS integer
LANGUAGE plpgsql
AS $$
DECLARE
  v_count integer;
BEGIN
  WITH deleted AS (
    DELETE FROM public.temp_email_sessions
    WHERE expires_at <= now() - interval '30 days'
    RETURNING 1
  )
  SELECT count(*) INTO v_count FROM deleted;
  RETURN v_count;
END;
$$;

GRANT EXECUTE ON FUNCTION public.purge_stale_email_sessions() TO service_role;
