import { createFileRoute } from "@tanstack/react-router";
import { logger } from "@/lib/logger";

/**
 * Daily backstop sweep: prunes stale tool_request_submissions rows used for
 * per-IP rate limiting on the "request a tool" form (see
 * src/lib/tool-request.functions.ts). tool_requests itself is untouched —
 * it's the durable record of what was requested. Triggered by Vercel Cron
 * (see vercel.json); Vercel signs cron-triggered requests with
 * `Authorization: Bearer $CRON_SECRET`.
 */
async function purge(request: Request) {
  const cronSecret = process.env["CRON_SECRET"];
  if (!cronSecret || request.headers.get("authorization") !== `Bearer ${cronSecret}`) {
    logger.warn("cron.purge_tool_requests.unauthorized");
    return new Response("Unauthorized", { status: 401 });
  }

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: purged, error } = await supabaseAdmin.rpc("purge_stale_tool_request_submissions");
  if (error) {
    logger.error("cron.purge_tool_requests.failed", { err: error });
    throw new Error(error.message);
  }

  logger.info("cron.purge_tool_requests.completed", { purged });
  return new Response(JSON.stringify({ ok: true, purged }), {
    status: 200,
    headers: { "content-type": "application/json" },
  });
}

export const Route = createFileRoute("/api/cron/purge-tool-requests")({
  server: {
    handlers: {
      GET: ({ request }) => purge(request),
    },
  },
});
