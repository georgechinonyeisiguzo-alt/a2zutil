-- Temp email no longer offers a one-time-download recovery window: expired
-- or capped inboxes (and their messages) are deleted outright instead of
-- being archived for later retrieval. Message cap also drops from 100 to 15
-- per address.

DROP FUNCTION IF EXISTS public.download_email_inbox(text);

ALTER TABLE public.temp_email_sessions DROP COLUMN downloaded_at;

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

  RETURN 'ok';
END;
$$;

-- Deletes sessions (and cascades their messages) the moment they're expired
-- or capped — no grace period for recovery. The app also deletes lazily on
-- read (see getEmailInbox), so this sweep is really a backstop for inboxes
-- nobody ever revisits after they go stale.
CREATE OR REPLACE FUNCTION public.purge_stale_email_sessions()
RETURNS integer
LANGUAGE plpgsql
AS $$
DECLARE
  v_count integer;
BEGIN
  WITH deleted AS (
    DELETE FROM public.temp_email_sessions
    WHERE expires_at <= now() OR message_count >= 15
    RETURNING 1
  )
  SELECT count(*) INTO v_count FROM deleted;
  RETURN v_count;
END;
$$;
