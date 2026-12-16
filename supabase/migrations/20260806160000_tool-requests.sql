-- Stores "request a tool" submissions from the floating request button
-- (src/components/site/ToolRequestButton.tsx). Public, no-signup form, so
-- submissions are rate-limited per IP the same way email address creation
-- is (see 20260806150000_temp-email-rate-limits.sql) to stop a script from
-- flooding the table.

CREATE TABLE public.tool_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tool_name text NOT NULL,
  details text NOT NULL DEFAULT '',
  email text,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT ALL ON public.tool_requests TO service_role;
ALTER TABLE public.tool_requests ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.tool_request_submissions (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  ip text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX tool_request_submissions_ip_created_at_idx
  ON public.tool_request_submissions (ip, created_at);

GRANT ALL ON public.tool_request_submissions TO service_role;
ALTER TABLE public.tool_request_submissions ENABLE ROW LEVEL SECURITY;

-- Atomically checks whether `p_ip` is under its submission limit for the
-- window and, if so, records this attempt and inserts the request in the
-- same statement so a caller can't record a submission without an insert
-- (or vice versa) landing.
CREATE OR REPLACE FUNCTION public.submit_tool_request(
  p_ip text,
  p_window_minutes integer,
  p_max_count integer,
  p_tool_name text,
  p_details text,
  p_email text
) RETURNS text
LANGUAGE plpgsql
AS $$
DECLARE
  v_count integer;
BEGIN
  DELETE FROM public.tool_request_submissions
  WHERE ip = p_ip AND created_at <= now() - (p_window_minutes || ' minutes')::interval;

  SELECT count(*) INTO v_count
  FROM public.tool_request_submissions
  WHERE ip = p_ip;

  IF v_count >= p_max_count THEN
    RETURN 'rate_limited';
  END IF;

  INSERT INTO public.tool_request_submissions (ip) VALUES (p_ip);
  INSERT INTO public.tool_requests (tool_name, details, email)
  VALUES (p_tool_name, p_details, p_email);

  RETURN 'ok';
END;
$$;

GRANT EXECUTE ON FUNCTION public.submit_tool_request(text, integer, integer, text, text, text) TO service_role;

-- Backstop cleanup, mirroring purge_stale_email_sessions: sweeps rows old
-- enough that no rate-limit window could still reference them.
-- tool_requests itself is left alone — it's the point of the table.
CREATE OR REPLACE FUNCTION public.purge_stale_tool_request_submissions()
RETURNS integer
LANGUAGE plpgsql
AS $$
DECLARE
  v_count integer;
BEGIN
  WITH deleted AS (
    DELETE FROM public.tool_request_submissions
    WHERE created_at <= now() - interval '24 hours'
    RETURNING 1
  )
  SELECT count(*) INTO v_count FROM deleted;
  RETURN v_count;
END;
$$;

GRANT EXECUTE ON FUNCTION public.purge_stale_tool_request_submissions() TO service_role;
