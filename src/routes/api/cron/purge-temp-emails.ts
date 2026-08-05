import { createFileRoute } from "@tanstack/react-router";
import { logger } from "@/lib/logger";

/**
 * Daily hard-cutoff sweep: deletes temp_email_sessions (cascading to their
 * temp_email_messages) 30 days past expiry, whether or not they were ever
 * downloaded. Triggered by Vercel Cron (see vercel.json); Vercel signs
 * cron-triggered requests with `Authorization: Bearer $CRON_SECRET`.
 */
async function purge(request: Request) {
  const cronSecret = process.env["CRON_SECRET"];
  if (!cronSecret || request.headers.get("authorization") !== `Bearer ${cronSecret}`) {
    logger.warn("cron.purge_temp_emails.unauthorized");
    return new Response("Unauthorized", { status: 401 });
  }

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: purged, error } = await supabaseAdmin.rpc("purge_stale_email_sessions");
  if (error) {
    logger.error("cron.purge_temp_emails.failed", { err: error });
    throw new Error(error.message);
  }

  logger.info("cron.purge_temp_emails.completed", { purged });
  return new Response(JSON.stringify({ ok: true, purged }), {
    status: 200,
    headers: { "content-type": "application/json" },
  });
}

export const Route = createFileRoute("/api/cron/purge-temp-emails")({
  server: {
    handlers: {
      GET: ({ request }) => purge(request),
    },
  },
});
