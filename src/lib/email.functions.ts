import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { logger } from "@/lib/logger";
import { randomTempEmailToken } from "@/lib/temp-email-words";

export type EmailMessageRecord = {
  id: string;
  from_address: string;
  to_address: string;
  subject: string;
  text_body: string | null;
  html_body: string | null;
  headers: Record<string, string>;
  attachments: { filename: string; content_type: string; size: number }[];
  created_at: string;
};

function getMailDomain(): string {
  return process.env["EMAIL_INBOUND_DOMAIN"] || "mail.a2zutil.dev";
}

export const createEmailInbox = createServerFn({ method: "POST" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  // Token is random-word-based for readability, so a collision against an
  // existing token (unique constraint, Postgres code 23505) is possible,
  // just unlikely — retry with a fresh token rather than failing outright.
  const maxAttempts = 5;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const token = randomTempEmailToken();
    const { data, error } = await supabaseAdmin
      .from("temp_email_sessions")
      .insert({ token })
      .select("token, expires_at")
      .single();
    if (!error) {
      logger.info("email_inbox.created", { token: data.token });
      return {
        token: data.token,
        address: `${data.token}@${getMailDomain()}`,
        expiresAt: data.expires_at,
      };
    }
    if (error.code !== "23505" || attempt === maxAttempts) {
      logger.error("email_inbox.create_failed", { err: error });
      throw new Error(error.message);
    }
  }
  throw new Error("Could not generate a unique address. Please try again.");
});

export type EmailInboxStatus = "active" | "archived" | "downloaded";

export const getEmailInbox = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) => z.object({ token: z.string().min(8).max(64) }).parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: session } = await supabaseAdmin
      .from("temp_email_sessions")
      .select("token, expires_at, message_count, downloaded_at")
      .eq("token", data.token)
      .maybeSingle();
    if (!session) return { found: false as const };

    const status: EmailInboxStatus = session.downloaded_at
      ? "downloaded"
      : new Date(session.expires_at).getTime() <= Date.now() || session.message_count >= 100
        ? "archived"
        : "active";

    const { data: messages, error } = await supabaseAdmin
      .from("temp_email_messages")
      .select(
        "id, from_address, to_address, subject, text_body, html_body, headers, attachments, created_at",
      )
      .eq("token", data.token)
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) {
      logger.error("email_inbox.fetch_failed", { err: error, token: data.token });
      throw new Error(error.message);
    }

    return {
      found: true as const,
      status,
      address: `${session.token}@${getMailDomain()}`,
      expiresAt: session.expires_at,
      messageCount: session.message_count,
      messages:
        status === "downloaded" ? [] : ((messages ?? []) as unknown as EmailMessageRecord[]),
    };
  });

export const clearEmailInbox = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ token: z.string().min(8).max(64) }).parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("temp_email_messages")
      .delete()
      .eq("token", data.token);
    if (error) {
      logger.error("email_inbox.clear_failed", { err: error, token: data.token });
      throw new Error(error.message);
    }
    return { ok: true };
  });

/**
 * Deletes the inbox itself (not just its captured messages), so a user can
 * discard an address upfront instead of waiting for it to expire. Cascades
 * to `temp_email_messages` via the FK's ON DELETE CASCADE.
 */
export const deleteEmailInbox = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ token: z.string().min(8).max(64) }).parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("temp_email_sessions")
      .delete()
      .eq("token", data.token);
    if (error) {
      logger.error("email_inbox.delete_failed", { err: error, token: data.token });
      throw new Error(error.message);
    }
    logger.info("email_inbox.deleted", { token: data.token });
    return { ok: true };
  });

/**
 * One-time export: claims the inbox and deletes its captured messages from
 * Supabase in the same atomic statement (see download_email_inbox()), so a
 * retry or a second visitor can never receive the data twice.
 */
export const downloadEmailInbox = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ token: z.string().min(8).max(64) }).parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: messages, error } = await supabaseAdmin.rpc("download_email_inbox", {
      p_token: data.token,
    });
    if (error) {
      logger.error("email_inbox.download_failed", { err: error, token: data.token });
      throw new Error(error.message);
    }
    logger.info("email_inbox.downloaded", { token: data.token, count: messages?.length ?? 0 });

    return {
      messages: (messages ?? []) as unknown as EmailMessageRecord[],
    };
  });
