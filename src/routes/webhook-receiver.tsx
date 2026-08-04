import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ChevronDown, Inbox, Loader2, RefreshCw, Trash2, Webhook } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/tools/CopyButton";
import { JsonHighlight } from "@/components/tools/JsonHighlight";
import {
  clearWebhookInbox,
  createWebhookInbox,
  getWebhookInbox,
  type WebhookRequestRecord,
} from "@/lib/webhook.functions";

export const Route = createFileRoute("/webhook-receiver")({
  head: () => ({
    meta: [
      { title: "Webhook Receiver — Test & Inspect Webhooks Live — devbench" },
      {
        name: "description",
        content:
          "Get a temporary webhook URL instantly and watch incoming requests arrive live: method, headers, body and timestamp. No signup, sessions expire automatically.",
      },
      { property: "og:title", content: "Webhook Receiver — devbench" },
      {
        property: "og:description",
        content:
          "A temporary URL for testing webhooks, with live inspection of every incoming request.",
      },
      { property: "og:url", content: "/webhook-receiver" },
      { property: "og:type", content: "article" },
    ],
    links: [{ rel: "canonical", href: "/webhook-receiver" }],
  }),
  component: WebhookReceiverPage,
});

const STORAGE_KEY = "devbench.webhook.token";

function relativeTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const s = Math.max(0, Math.round(diff / 1000));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.round(s / 60)}m ago`;
  return `${Math.round(s / 3600)}h ago`;
}

function expiresIn(iso: string) {
  const diff = new Date(iso).getTime() - Date.now();
  if (diff <= 0) return "expired";
  const h = Math.floor(diff / 3_600_000);
  const m = Math.floor((diff % 3_600_000) / 60_000);
  return h > 0 ? `${h}h ${m}m` : `${Math.max(1, m)}m`;

}

function prettyBody(body: string) {
  try {
    return { text: JSON.stringify(JSON.parse(body), null, 2), isJson: true };
  } catch {
    return { text: body, isJson: false };
  }
}

function WebhookReceiverPage() {
  const [token, setToken] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const create = useServerFn(createWebhookInbox);
  const fetchInbox = useServerFn(getWebhookInbox);
  const clearInbox = useServerFn(clearWebhookInbox);

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) setToken(saved);
  }, []);

  const startSession = async () => {
    setCreating(true);
    try {
      const result = await create();
      window.localStorage.setItem(STORAGE_KEY, result.token);
      setToken(result.token);
    } catch {
      toast.error("Could not start a session. Please try again.");
    } finally {
      setCreating(false);
    }
  };

  const inbox = useQuery({
    queryKey: ["webhook-inbox", token],
    enabled: Boolean(token),
    refetchInterval: 3000,
    queryFn: () => fetchInbox({ data: { token: token! } }),
  });

  useEffect(() => {
    if (inbox.data && inbox.data.found === false) {
      window.localStorage.removeItem(STORAGE_KEY);
      setToken(null);
    }
  }, [inbox.data]);

  const url =
    token && typeof window !== "undefined"
      ? `${window.location.origin}/api/public/hook/${token}`
      : "";

  const requests: WebhookRequestRecord[] =
    inbox.data && inbox.data.found ? inbox.data.requests : [];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 sm:flex sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-muted text-primary">
            <Webhook className="size-5" />
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-bold sm:text-3xl">Webhook Receiver</h1>
            <p className="text-sm text-muted-foreground">
              A temporary endpoint for inspecting live webhook deliveries.
            </p>
          </div>
        </div>
      </div>

      <section className="card-surface mt-6 p-5">
        <h2 className="text-sm font-semibold">Getting started</h2>
        <ol className="mt-3 space-y-1.5 text-sm text-muted-foreground">
          <li>1. Copy your unique URL below.</li>
          <li>2. Paste it into any service&apos;s webhook configuration (Stripe, Flutterwave, GitHub, your own app).</li>
          <li>3. Send a test event — it appears here within a few seconds.</li>
        </ol>

        {token ? (
          <>
            <div className="mt-5 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
              <code className="block overflow-x-auto rounded-md border border-border bg-background px-3 py-2.5 font-mono text-sm">
                {url}
              </code>
              <CopyButton value={url} label="Copy URL" size="default" />
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Accepts GET, POST, PUT, PATCH and DELETE. This session expires in{" "}
              <span className="text-foreground">
                {inbox.data?.found ? expiresIn(inbox.data.expiresAt) : "…"}
              </span>
              , after which the URL stops accepting requests.
            </p>
          </>
        ) : (
          <Button className="mt-5" onClick={startSession} disabled={creating}>
            {creating ? <Loader2 className="animate-spin" /> : <Webhook />}
            Generate my webhook URL
          </Button>
        )}
      </section>

      <section className="mt-8">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <h2 className="min-w-0 truncate text-lg font-semibold">
            Requests{" "}
            <span className="font-mono text-sm text-muted-foreground">({requests.length})</span>
          </h2>
          <div className="flex shrink-0 gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => inbox.refetch()}
              disabled={!token || inbox.isFetching}
            >
              <RefreshCw className={inbox.isFetching ? "animate-spin" : ""} /> Refresh
            </Button>
            <Button
              variant="ghost"
              size="sm"
              disabled={!token || requests.length === 0}
              onClick={async () => {
                if (!token) return;
                await clearInbox({ data: { token } });
                await queryClient.invalidateQueries({ queryKey: ["webhook-inbox", token] });
                toast.success("History cleared");
              }}
            >
              <Trash2 /> Clear
            </Button>
          </div>
        </div>

        {!token ? (
          <p className="card-surface mt-4 p-8 text-center text-sm text-muted-foreground">
            Generate a URL above to start listening.
          </p>
        ) : requests.length === 0 ? (
          <div className="card-surface mt-4 p-10 text-center">
            <Inbox className="mx-auto size-6 text-muted-foreground" />
            <p className="mt-3 text-sm text-muted-foreground">
              Waiting for the first request… this page checks every few seconds.
            </p>
          </div>
        ) : (
          <ul className="mt-4 space-y-3">
            {requests.map((req) => {
              const open = openId === req.id;
              const body = prettyBody(req.body);
              return (
                <li key={req.id} className="card-surface overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenId(open ? null : req.id)}
                    className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 text-left hover:bg-muted/50"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="shrink-0 rounded-md bg-muted px-2 py-1 font-mono text-xs text-primary">
                        {req.method}
                      </span>
                      <span className="truncate font-mono text-sm text-muted-foreground">
                        {req.query ? `${req.path}${req.query}` : req.path}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
                      {relativeTime(req.created_at)}
                      <ChevronDown className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} />
                    </span>
                  </button>

                  {open ? (
                    <div className="border-t border-border px-4 py-4">
                      <p className="font-mono text-xs text-muted-foreground">
                        {new Date(req.created_at).toLocaleString()}
                        {req.source_ip ? ` · from ${req.source_ip}` : ""}
                      </p>

                      <div className="mt-4">
                        <p className="text-xs font-semibold">Headers</p>
                        <pre className="mt-2 max-h-56 overflow-auto rounded-md bg-background p-3 font-mono text-xs whitespace-pre-wrap break-words">
                          <code>
                            {Object.entries(req.headers)
                              .map(([k, v]) => `${k}: ${v}`)
                              .join("\n")}
                          </code>
                        </pre>
                      </div>

                      <div className="mt-4">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-semibold">
                            Body {body.isJson ? <span className="text-muted-foreground">(JSON)</span> : null}
                          </p>
                          <CopyButton value={req.body} label="Copy raw payload" />
                        </div>
                        <pre className="mt-2 max-h-96 overflow-auto rounded-md bg-background p-3 font-mono text-xs whitespace-pre-wrap break-words">
                          <code>
                            {body.isJson ? (
                              <JsonHighlight code={body.text} />
                            ) : (
                              body.text || "(empty body)"
                            )}
                          </code>
                        </pre>
                      </div>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <p className="mt-8 text-xs text-muted-foreground">
        Requests sent to your temporary URL are stored so you can inspect them, then removed when the
        session expires. Use test events only — never point a production webhook carrying real
        customer data here. Authorization and cookie headers are redacted on arrival.
      </p>
    </div>
  );
}
