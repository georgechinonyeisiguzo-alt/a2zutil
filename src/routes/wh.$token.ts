import { createFileRoute } from "@tanstack/react-router";
import { getRequestIP } from "@tanstack/react-start/server";
import { FEATURES } from "@/lib/feature-flags";
import { logger } from "@/lib/logger";

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * Headers that commonly carry credentials. Captured requests are stored
 * verbatim for inspection, but these values are never persisted — only that
 * the header was present.
 */
const REDACTED_HEADERS =
  /^(cookie|set-cookie|authorization|proxy-authorization|x-api-key|x-auth-token)$/i;

/**
 * A GET with no query string and no body carries nothing to capture — it's
 * almost always a human opening the URL in a browser, not a real delivery.
 * Send them somewhere useful instead of logging a blank request against the
 * inbox's 100-request cap.
 */
function bareGetPage(token: string, origin: string) {
  const viewUrl = `${origin}/webhook?token=${token}`;
  return new Response(
    `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Webhook URL — a2zutil.dev</title>
<meta name="robots" content="noindex">
<style>
  body { font: 16px/1.5 system-ui, sans-serif; max-width: 32rem; margin: 4rem auto; padding: 0 1.5rem; color: #1a1a1a; }
  a { color: #2563eb; }
  code { background: #f1f1f1; padding: 0.15em 0.4em; border-radius: 4px; }
</style>
</head>
<body>
<p>This is a webhook inbox URL (<code>${token}</code>). It's waiting to receive requests — point a service's webhook config at it, then come back here.</p>
<p><a href="${viewUrl}">View this webhook's captured requests →</a></p>
</body>
</html>`,
    { status: 200, headers: { "content-type": "text/html; charset=utf-8" } },
  );
}

/**
 * Public webhook sink: any HTTP method sent to /wh/<uuid> is recorded
 * against that inbox. Callers are untrusted, so input is size-capped and
 * only ever stored — never executed or reflected.
 */
async function capture(request: Request, token: string) {
  if (!FEATURES.webhookReceiver) {
    return new Response(JSON.stringify({ error: "Not found" }), {
      status: 404,
      headers: { "content-type": "application/json" },
    });
  }

  if (!UUID_V4.test(token)) {
    logger.warn("webhook.invalid_token", { method: request.method });
    return new Response(JSON.stringify({ error: "Invalid inbox token" }), {
      status: 400,
      headers: { "content-type": "application/json" },
    });
  }

  const url = new URL(request.url);

  let body = "";
  try {
    body = (await request.text()).slice(0, 100_000);
  } catch {
    body = "";
  }

  if (request.method === "GET" && url.search === "" && body === "") {
    return bareGetPage(token, url.origin);
  }

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  const headers: Record<string, string> = {};
  request.headers.forEach((value, key) => {
    const redacted = REDACTED_HEADERS.test(key);
    headers[key] = redacted ? "[redacted]" : value.slice(0, 2000);
  });

  const { data: outcome, error } = await supabaseAdmin.rpc("capture_webhook_request", {
    p_token: token,
    p_method: request.method,
    p_path: url.pathname,
    p_query: url.search,
    p_headers: headers,
    p_body: body,
    p_source_ip: getRequestIP({ xForwardedFor: true }) ?? null,
  });
  if (error) {
    logger.error("webhook.capture_failed", { err: error, token, method: request.method });
    throw new Error(error.message);
  }

  if (outcome === "not_found") {
    logger.warn("webhook.capture_rejected", { token, method: request.method, outcome });
    return new Response(JSON.stringify({ error: "Unknown inbox" }), {
      status: 404,
      headers: { "content-type": "application/json" },
    });
  }
  if (outcome === "expired") {
    logger.warn("webhook.capture_rejected", { token, method: request.method, outcome });
    return new Response(JSON.stringify({ error: "This inbox has expired" }), {
      status: 410,
      headers: { "content-type": "application/json" },
    });
  }
  if (outcome === "capped") {
    logger.warn("webhook.capture_rejected", { token, method: request.method, outcome });
    return new Response(
      JSON.stringify({ error: "This inbox has reached its 100-request capacity" }),
      { status: 410, headers: { "content-type": "application/json" } },
    );
  }

  return new Response(JSON.stringify({ ok: true, received: true }), {
    status: 200,
    headers: { "content-type": "application/json" },
  });
}

export const Route = createFileRoute("/wh/$token")({
  server: {
    handlers: {
      GET: ({ request, params }) => capture(request, params.token),
      POST: ({ request, params }) => capture(request, params.token),
      PUT: ({ request, params }) => capture(request, params.token),
      PATCH: ({ request, params }) => capture(request, params.token),
      DELETE: ({ request, params }) => capture(request, params.token),
    },
  },
});
