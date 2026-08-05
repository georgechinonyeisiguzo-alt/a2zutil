import { createFileRoute } from "@tanstack/react-router";
import { FEATURES } from "@/lib/feature-flags";
import { logger } from "@/lib/logger";

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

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

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  const url = new URL(request.url);
  const headers: Record<string, string> = {};
  request.headers.forEach((value, key) => {
    const redacted = /^(cookie|authorization)$/i.test(key);
    headers[key] = redacted ? "[redacted]" : value.slice(0, 2000);
  });

  let body = "";
  try {
    body = (await request.text()).slice(0, 100_000);
  } catch {
    body = "";
  }

  const { data: outcome, error } = await supabaseAdmin.rpc("capture_webhook_request", {
    p_token: token,
    p_method: request.method,
    p_path: url.pathname,
    p_query: url.search,
    p_headers: headers,
    p_body: body,
    p_source_ip:
      request.headers.get("cf-connecting-ip") ??
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      null,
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
