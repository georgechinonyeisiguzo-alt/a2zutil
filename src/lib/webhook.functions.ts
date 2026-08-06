import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { logger } from "@/lib/logger";

export type WebhookRequestRecord = {
  id: string;
  method: string;
  path: string;
  query: string;
  headers: Record<string, string>;
  body: string;
  source_ip: string | null;
  created_at: string;
};

export const createWebhookInbox = createServerFn({ method: "POST" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const token = crypto.randomUUID();
  const { data, error } = await supabaseAdmin
    .from("webhook_sessions")
    .insert({ token })
    .select("token, expires_at")
    .single();
  if (error) {
    logger.error("webhook_inbox.create_failed", { err: error });
    throw new Error(error.message);
  }
  logger.info("webhook_inbox.created", { token: data.token });
  return { token: data.token, expiresAt: data.expires_at };
});

export type WebhookInboxStatus = "active" | "archived" | "downloaded";

export const getWebhookInbox = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) => z.object({ token: z.string().uuid() }).parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: session } = await supabaseAdmin
      .from("webhook_sessions")
      .select("token, expires_at, request_count, downloaded_at")
      .eq("token", data.token)
      .maybeSingle();
    if (!session) return { found: false as const };

    const status: WebhookInboxStatus = session.downloaded_at
      ? "downloaded"
      : new Date(session.expires_at).getTime() <= Date.now() || session.request_count >= 100
        ? "archived"
        : "active";

    const { data: requests, error } = await supabaseAdmin
      .from("webhook_requests")
      .select("id, method, path, query, headers, body, source_ip, created_at")
      .eq("token", data.token)
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) {
      logger.error("webhook_inbox.fetch_failed", { err: error, token: data.token });
      throw new Error(error.message);
    }

    return {
      found: true as const,
      status,
      expiresAt: session.expires_at,
      requestCount: session.request_count,
      requests:
        status === "downloaded" ? [] : ((requests ?? []) as unknown as WebhookRequestRecord[]),
    };
  });

export const clearWebhookInbox = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ token: z.string().uuid() }).parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("webhook_requests").delete().eq("token", data.token);
    if (error) {
      logger.error("webhook_inbox.clear_failed", { err: error, token: data.token });
      throw new Error(error.message);
    }
    return { ok: true };
  });

/**
 * Deletes the inbox itself (not just its captured requests), so a user can
 * discard a webhook upfront instead of waiting for it to expire. Cascades to
 * `webhook_requests` via the FK's ON DELETE CASCADE.
 */
export const deleteWebhookInbox = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ token: z.string().uuid() }).parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("webhook_sessions").delete().eq("token", data.token);
    if (error) {
      logger.error("webhook_inbox.delete_failed", { err: error, token: data.token });
      throw new Error(error.message);
    }
    logger.info("webhook_inbox.deleted", { token: data.token });
    return { ok: true };
  });

/**
 * One-time export: claims the inbox and deletes its captured requests from
 * Supabase in the same atomic statement (see download_webhook_inbox()), so a
 * retry or a second visitor can never receive the data twice.
 */
export const downloadWebhookInbox = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ token: z.string().uuid() }).parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: requests, error } = await supabaseAdmin.rpc("download_webhook_inbox", {
      p_token: data.token,
    });
    if (error) {
      logger.error("webhook_inbox.download_failed", { err: error, token: data.token });
      throw new Error(error.message);
    }
    logger.info("webhook_inbox.downloaded", { token: data.token, count: requests?.length ?? 0 });

    return {
      requests: (requests ?? []) as unknown as WebhookRequestRecord[],
    };
  });
