import { createFileRoute } from "@tanstack/react-router";
import { FEATURES } from "@/lib/feature-flags";
import { logger } from "@/lib/logger";

/**
 * Resend inbound-email webhook sink. Resend delivers an `email.received`
 * event (metadata only — no body/attachments) for any address at
 * EMAIL_INBOUND_DOMAIN; the recipient's local-part is the inbox token. The
 * full body is fetched separately via the Received Emails API using the
 * event's email_id, then stored against that token's inbox.
 */

interface ResendReceivedEvent {
  type: string;
  data: {
    email_id: string;
    from: string;
    to: string[];
    subject: string;
  };
}

interface ResendReceivedEmail {
  subject: string;
  from: string;
  to: string[];
  text: string | null;
  html: string | null;
  headers: Record<string, string> | Array<{ name: string; value: string }>;
  attachments: { filename: string; content_type: string; size: number }[];
}

function tokenFromAddress(address: string, domain: string): string | null {
  const [local, addrDomain] = address.split("@");
  if (!local || !addrDomain) return null;
  return addrDomain.toLowerCase() === domain.toLowerCase() ? local : null;
}

function normalizeHeaders(headers: ResendReceivedEmail["headers"]): Record<string, string> {
  if (Array.isArray(headers)) {
    return Object.fromEntries(headers.map((h) => [h.name, h.value]));
  }
  return headers ?? {};
}

async function handleInbound(request: Request): Promise<Response> {
  if (!FEATURES.tempEmail) {
    return new Response("Not found", { status: 404 });
  }

  const webhookSecret = process.env["RESEND_WEBHOOK_SECRET"];
  const apiKey = process.env["RESEND_API_KEY"];
  const domain = process.env["EMAIL_INBOUND_DOMAIN"] || "mail.a2zutil.dev";
  if (!webhookSecret || !apiKey) {
    logger.error("mail_inbound.not_configured");
    return new Response("Not configured", { status: 500 });
  }

  const payload = await request.text();
  const { Resend } = await import("resend");
  const resend = new Resend(apiKey);

  let event: ResendReceivedEvent;
  try {
    event = resend.webhooks.verify({
      payload,
      headers: {
        id: request.headers.get("svix-id") ?? "",
        timestamp: request.headers.get("svix-timestamp") ?? "",
        signature: request.headers.get("svix-signature") ?? "",
      },
      webhookSecret,
    }) as ResendReceivedEvent;
  } catch (err) {
    logger.warn("mail_inbound.invalid_signature", { err });
    return new Response("Invalid signature", { status: 400 });
  }

  if (event.type !== "email.received") {
    logger.info("mail_inbound.ignored", { type: event.type });
    return new Response(JSON.stringify({ ok: true, ignored: event.type }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  }

  const recipient = event.data.to.find((addr) => tokenFromAddress(addr, domain));
  const token = recipient ? tokenFromAddress(recipient, domain) : null;
  if (!token) {
    logger.warn("mail_inbound.unmatched_recipient", { to: event.data.to });
    return new Response(JSON.stringify({ ok: true, ignored: "no matching recipient" }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  }

  let upstream: Response;
  try {
    upstream = await fetch(`https://api.resend.com/emails/receiving/${event.data.email_id}`, {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
  } catch (err) {
    logger.error("mail_inbound.upstream_unreachable", { err, emailId: event.data.email_id });
    return new Response("Upstream fetch failed", { status: 502 });
  }
  if (!upstream.ok) {
    logger.error("mail_inbound.upstream_fetch_failed", {
      emailId: event.data.email_id,
      status: upstream.status,
    });
    return new Response("Upstream fetch failed", { status: 502 });
  }
  const email = (await upstream.json()) as ResendReceivedEmail;

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: outcome, error } = await supabaseAdmin.rpc("capture_email_message", {
    p_token: token,
    p_resend_email_id: event.data.email_id,
    p_from: email.from,
    p_to: recipient!,
    p_subject: email.subject ?? "",
    p_text: email.text,
    p_html: email.html,
    p_headers: normalizeHeaders(email.headers),
    p_attachments: email.attachments.map((a) => ({
      filename: a.filename,
      content_type: a.content_type,
      size: a.size,
    })),
  });
  if (error) {
    logger.error("mail_inbound.capture_failed", {
      err: error,
      token,
      emailId: event.data.email_id,
    });
    throw new Error(error.message);
  }

  logger.info("mail_inbound.captured", { token, emailId: event.data.email_id, outcome });
  return new Response(JSON.stringify({ ok: true, outcome }), {
    status: 200,
    headers: { "content-type": "application/json" },
  });
}

export const Route = createFileRoute("/api/public/mail-inbound")({
  server: {
    handlers: {
      POST: ({ request }) => handleInbound(request),
    },
  },
});
