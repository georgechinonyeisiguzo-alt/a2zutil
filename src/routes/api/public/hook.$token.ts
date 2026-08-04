import { createFileRoute } from "@tanstack/react-router";

/**
 * Public webhook sink: any HTTP method sent to /api/public/hook/<token> is
 * recorded against that inbox. Callers are untrusted, so input is size-capped
 * and only ever stored — never executed or reflected.
 */
async function capture(request: Request, token: string) {
  if (!/^[a-z0-9]{8,64}$/i.test(token)) {
    return new Response(JSON.stringify({ error: "Invalid inbox token" }), {
      status: 400,
      headers: { "content-type": "application/json" },
    });
  }

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  const { data: session } = await supabaseAdmin
    .from("webhook_sessions")
    .select("token, expires_at")
    .eq("token", token)
    .maybeSingle();

  if (!session) {
    return new Response(JSON.stringify({ error: "Unknown or expired inbox" }), {
      status: 404,
      headers: { "content-type": "application/json" },
    });
  }
  if (new Date(session.expires_at).getTime() < Date.now()) {
    return new Response(JSON.stringify({ error: "This inbox has expired" }), {
      status: 410,
      headers: { "content-type": "application/json" },
    });
  }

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

  await supabaseAdmin.from("webhook_requests").insert({
    token,
    method: request.method,
    path: url.pathname,
    query: url.search,
    headers,
    body,
    source_ip:
      request.headers.get("cf-connecting-ip") ??
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      null,
  });

  return new Response(JSON.stringify({ ok: true, received: true }), {
    status: 200,
    headers: { "content-type": "application/json" },
  });
}

export const Route = createFileRoute("/api/public/hook/$token")({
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
