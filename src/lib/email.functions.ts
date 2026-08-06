import { createServerFn } from "@tanstack/react-start";
import { getRequestIP } from "@tanstack/react-start/server";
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

const MESSAGE_CAP = 15;

// Resend's inbound plan caps received mail at 100/day, shared across every
// user of this tool. Stop handing out new addresses once today's durable
// received-count nears that ceiling, so we don't create inboxes that then
// silently can't receive anything for the rest of the day.
const DAILY_SOFT_CAP = Number(process.env["EMAIL_DAILY_SOFT_CAP"] ?? 90);

// This is a public, no-signup tool, so address creation is rate-limited per
// IP to stop a single script from burning the shared daily quota.
const CREATE_RATE_LIMIT_MAX = Number(process.env["EMAIL_CREATE_RATE_LIMIT_MAX"] ?? 5);
const CREATE_RATE_LIMIT_WINDOW_MINUTES = Number(
  process.env["EMAIL_CREATE_RATE_LIMIT_WINDOW_MINUTES"] ?? 60,
);

export type CreateEmailInboxResult =
  | { ok: true; token: string; address: string; expiresAt: string }
  | { ok: false; reason: "capacity" | "rate_limited" };

export const createEmailInbox = createServerFn({ method: "POST" }).handler(
  async (): Promise<CreateEmailInboxResult> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: dailyUsage, error: usageError } =
      await supabaseAdmin.rpc("get_email_daily_usage");
    if (usageError) {
      logger.error("email_inbox.usage_check_failed", { err: usageError });
      throw new Error(usageError.message);
    }
    if ((dailyUsage ?? 0) >= DAILY_SOFT_CAP) {
      logger.warn("email_inbox.create_blocked_capacity", { dailyUsage });
      return { ok: false, reason: "capacity" };
    }

    const ip = getRequestIP({ xForwardedFor: true }) ?? "unknown";
    const { data: allowed, error: rateError } = await supabaseAdmin.rpc(
      "check_and_record_email_creation",
      {
        p_ip: ip,
        p_window_minutes: CREATE_RATE_LIMIT_WINDOW_MINUTES,
        p_max_count: CREATE_RATE_LIMIT_MAX,
      },
    );
    if (rateError) {
      logger.error("email_inbox.rate_check_failed", { err: rateError });
      throw new Error(rateError.message);
    }
    if (!allowed) {
      logger.warn("email_inbox.create_blocked_rate_limit", { ip });
      return { ok: false, reason: "rate_limited" };
    }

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
          ok: true,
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
  },
);

/**
 * There's no archived/recovery state: an inbox is either active or gone. If
 * it's past expiry or the message cap, it's deleted right here on read
 * rather than kept around for later retrieval — purge_stale_email_sessions
 * is just a backstop for inboxes nobody ever checks again.
 */
export const getEmailInbox = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) => z.object({ token: z.string().min(8).max(64) }).parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: session } = await supabaseAdmin
      .from("temp_email_sessions")
      .select("token, expires_at, message_count")
      .eq("token", data.token)
      .maybeSingle();
    if (!session) return { found: false as const };

    const expired =
      new Date(session.expires_at).getTime() <= Date.now() || session.message_count >= MESSAGE_CAP;
    if (expired) {
      await supabaseAdmin.from("temp_email_sessions").delete().eq("token", data.token);
      logger.info("email_inbox.expired_on_read", { token: data.token });
      return { found: false as const };
    }

    const { data: messages, error } = await supabaseAdmin
      .from("temp_email_messages")
      .select(
        "id, from_address, to_address, subject, text_body, html_body, headers, attachments, created_at",
      )
      .eq("token", data.token)
      .order("created_at", { ascending: false })
      .limit(MESSAGE_CAP);
    if (error) {
      logger.error("email_inbox.fetch_failed", { err: error, token: data.token });
      throw new Error(error.message);
    }

    return {
      found: true as const,
      address: `${session.token}@${getMailDomain()}`,
      expiresAt: session.expires_at,
      messageCount: session.message_count,
      messages: (messages ?? []) as unknown as EmailMessageRecord[],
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
