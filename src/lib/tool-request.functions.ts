import { createServerFn } from "@tanstack/react-start";
import { getRequestIP } from "@tanstack/react-start/server";
import { z } from "zod";
import { logger } from "@/lib/logger";

// Public, no-signup form (see ToolRequestButton), so submissions are
// rate-limited per IP the same way temp-email address creation is — without
// it, a single script could flood the table.
const RATE_LIMIT_MAX = Number(process.env["TOOL_REQUEST_RATE_LIMIT_MAX"] ?? 5);
const RATE_LIMIT_WINDOW_MINUTES = Number(
  process.env["TOOL_REQUEST_RATE_LIMIT_WINDOW_MINUTES"] ?? 60,
);

const toolRequestInput = z.object({
  toolName: z.string().trim().min(2).max(200),
  details: z.string().trim().max(2000).optional(),
  email: z.string().trim().email().max(320).optional().or(z.literal("")),
});

export type SubmitToolRequestResult = { ok: true } | { ok: false; reason: "rate_limited" };

export const submitToolRequest = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => toolRequestInput.parse(data))
  .handler(async ({ data }): Promise<SubmitToolRequestResult> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const ip = getRequestIP({ xForwardedFor: true }) ?? "unknown";
    const { data: result, error } = await supabaseAdmin.rpc("submit_tool_request", {
      p_ip: ip,
      p_window_minutes: RATE_LIMIT_WINDOW_MINUTES,
      p_max_count: RATE_LIMIT_MAX,
      p_tool_name: data.toolName,
      p_details: data.details ?? "",
      p_email: data.email || null,
    });
    if (error) {
      logger.error("tool_request.submit_failed", { err: error });
      throw new Error(error.message);
    }

    if (result === "rate_limited") {
      logger.warn("tool_request.rate_limited", { ip });
      return { ok: false, reason: "rate_limited" };
    }

    logger.info("tool_request.submitted", { toolName: data.toolName });
    return { ok: true };
  });
