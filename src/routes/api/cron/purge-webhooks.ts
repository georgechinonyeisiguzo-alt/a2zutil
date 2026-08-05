import { createFileRoute } from "@tanstack/react-router";
import { logger } from "@/lib/logger";

/**
 * Daily hard-cutoff sweep: deletes webhook_sessions (cascading to their
 * webhook_requests) 30 days past expiry, whether or not they were ever
 * downloaded, and prunes bin_lookup_cache entries past their 30-day TTL.
 * Triggered by Vercel Cron (see vercel.json); Vercel signs cron-triggered
 * requests with `Authorization: Bearer $CRON_SECRET`.
 */
async function purge(request: Request) {
  const cronSecret = process.env["CRON_SECRET"];
  if (!cronSecret || request.headers.get("authorization") !== `Bearer ${cronSecret}`) {
    logger.warn("cron.purge_webhooks.unauthorized");
    return new Response("Unauthorized", { status: 401 });
  }

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: purged, error } = await supabaseAdmin.rpc("purge_stale_webhook_sessions");
  if (error) {
    logger.error("cron.purge_webhooks.failed", { err: error });
    throw new Error(error.message);
  }

  const { purgeStaleBinLookupCache } = await import("@/integrations/supabase/local-schema");
  let purgedBinCache: number;
  try {
    purgedBinCache = await purgeStaleBinLookupCache(supabaseAdmin);
  } catch (err) {
    logger.error("cron.purge_webhooks.bin_cache_failed", { err });
    throw err;
  }

  logger.info("cron.purge_webhooks.completed", { purged, purgedBinCache });
  return new Response(JSON.stringify({ ok: true, purged, purgedBinCache }), {
    status: 200,
    headers: { "content-type": "application/json" },
  });
}

export const Route = createFileRoute("/api/cron/purge-webhooks")({
  server: {
    handlers: {
      GET: ({ request }) => purge(request),
    },
  },
});
