CREATE TABLE public.webhook_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '24 hours')
);

CREATE TABLE public.webhook_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token text NOT NULL REFERENCES public.webhook_sessions(token) ON DELETE CASCADE,
  method text NOT NULL,
  path text NOT NULL DEFAULT '',
  query text NOT NULL DEFAULT '',
  headers jsonb NOT NULL DEFAULT '{}'::jsonb,
  body text NOT NULL DEFAULT '',
  source_ip text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX webhook_requests_token_created_idx ON public.webhook_requests (token, created_at DESC);

GRANT ALL ON public.webhook_sessions TO service_role;
GRANT ALL ON public.webhook_requests TO service_role;

ALTER TABLE public.webhook_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.webhook_requests ENABLE ROW LEVEL SECURITY;