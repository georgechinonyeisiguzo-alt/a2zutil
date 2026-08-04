import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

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
  const token = crypto.randomUUID().replace(/-/g, "").slice(0, 20);
  const { data, error } = await supabaseAdmin
    .from("webhook_sessions")
    .insert({ token })
    .select("token, expires_at")
    .single();
  if (error) throw new Error(error.message);
  return { token: data.token, expiresAt: data.expires_at };
});

export const getWebhookInbox = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) => z.object({ token: z.string().min(8).max(64) }).parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: session } = await supabaseAdmin
      .from("webhook_sessions")
      .select("token, expires_at")
      .eq("token", data.token)
      .maybeSingle();
    if (!session) return { found: false as const };

    const { data: requests, error } = await supabaseAdmin
      .from("webhook_requests")
      .select("id, method, path, query, headers, body, source_ip, created_at")
      .eq("token", data.token)
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) throw new Error(error.message);

    return {
      found: true as const,
      expiresAt: session.expires_at,
      requests: (requests ?? []) as unknown as WebhookRequestRecord[],
    };
  });

export const clearWebhookInbox = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ token: z.string().min(8).max(64) }).parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("webhook_requests").delete().eq("token", data.token);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
