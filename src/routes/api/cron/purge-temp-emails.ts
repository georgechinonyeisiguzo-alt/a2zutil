import { createFileRoute } from "@tanstack/react-router";
import { logger } from "@/lib/logger";

/**
 * Daily backstop sweep: deletes temp_email_sessions (cascading to their
 * temp_email_messages) that are past expiry or the message cap, and prunes
 * stale email_address_creations rows used for per-IP rate limiting. Most
 * expired inboxes are already deleted lazily on read (see getEmailInbox) —
 * this catches the rest, inboxes nobody ever checks again. Triggered by
 * Vercel Cron (see vercel.json); Vercel signs cron-triggered requests with
 * `Authorization: Bearer $CRON_SECRET`.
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
