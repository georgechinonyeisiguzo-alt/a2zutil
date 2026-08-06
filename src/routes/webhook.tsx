import { createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Archive,
  Download,
  GitCompare,
  Inbox,
  Loader2,
  RefreshCw,
  Trash2,
  Webhook,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/tools/CopyButton";
import { JsonHighlight } from "@/components/tools/JsonHighlight";
import { ContentSection, FaqSection, RelatedTools, ToolJsonLd } from "@/components/tools/ToolPage";
import {
  clearWebhookInbox,
  createWebhookInbox,
  deleteWebhookInbox,
  downloadWebhookInbox,
  getWebhookInbox,
  type WebhookRequestRecord,
} from "@/lib/webhook.functions";
import { AdBanner, AdMobileAnchor, AdRailLayout, AdRectangle } from "@/components/ads/AdSlot";
import { FEATURES } from "@/lib/feature-flags";
import { cn } from "@/lib/utils";
import { JSON_COMPARE_HANDOFF_KEY } from "@/lib/json-compare-handoff";

export const Route = createFileRoute("/webhook")({
  validateSearch: (search: Record<string, unknown>): { token?: string | undefined } => ({
    token: typeof search["token"] === "string" ? search["token"] : undefined,
  }),
  beforeLoad: () => {
    if (!FEATURES.webhookReceiver) throw notFound();
  },
  head: ({ match }) => ({
    meta: [
      { title: "Webhook — Test & Inspect Webhooks Live — a2zutil.dev" },
      {
        name: "description",
        content:
          "Get a temporary webhook URL instantly and watch incoming requests arrive live: method, headers, body and timestamp. No signup, sessions expire automatically.",
      },
      { property: "og:title", content: "Webhook — a2zutil.dev" },
      {
        property: "og:description",
        content:
          "A temporary URL for testing webhooks, with live inspection of every incoming request.",
      },
      { property: "og:url", content: "/webhook" },
      { property: "og:type", content: "article" },
    ],
    links: [{ rel: "canonical", href: `${match.context.origin}/webhook` }],
  }),
  component: WebhookReceiverPage,
});

const STORAGE_KEY = "a2zutil.dev.webhook.token";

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
  const d = Math.floor(diff / 86_400_000);
  const h = Math.floor((diff % 86_400_000) / 3_600_000);
  const m = Math.floor((diff % 3_600_000) / 60_000);
  if (d > 0) return `${d}d ${h}h ${m}m`;
  if (h > 0) return `${h}h ${m}m`;
  return `${Math.max(1, m)}m`;
}

function prettyBody(body: string) {
  try {
    return { text: JSON.stringify(JSON.parse(body), null, 2), isJson: true };
  } catch {
    return { text: body, isJson: false };
  }
}

function queryToJson(query: string) {
  const params: Record<string, unknown> = {};
  for (const [key, value] of new URLSearchParams(query)) {
    if (value.length > 1 && (value[0] === "{" || value[0] === "[")) {
      try {
        params[key] = JSON.parse(value);
        continue;
      } catch {
        // not valid JSON, fall through to storing the raw string
      }
    }
    params[key] = value;
  }
  return JSON.stringify(params, null, 2);
}

function WebhookReceiverPage() {
  const { token: linkedToken } = Route.useSearch();
  const [token, setToken] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const create = useServerFn(createWebhookInbox);
  const fetchInbox = useServerFn(getWebhookInbox);
  const clearInbox = useServerFn(clearWebhookInbox);
  const downloadInbox = useServerFn(downloadWebhookInbox);
  const deleteInbox = useServerFn(deleteWebhookInbox);

  // A `?token=` link (e.g. from visiting the bare webhook URL) always wins
  // over whatever inbox was last active in this browser.
  useEffect(() => {
    if (linkedToken) {
      window.localStorage.setItem(STORAGE_KEY, linkedToken);
      setToken(linkedToken);
      return;
    }
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) setToken(saved);
  }, [linkedToken]);

  const startSession = async () => {
    setCreating(true);
    try {
      const result = await create();
      window.localStorage.setItem(STORAGE_KEY, result.token);
      setToken(result.token);
      setSelectedId(null);
    } catch {
      toast.error("Could not start a session. Please try again.");
    } finally {
      setCreating(false);
    }
  };

  const inbox = useQuery({
    queryKey: ["webhook-inbox", token],
    enabled: Boolean(token),
    refetchInterval: (query) => {
      const data = query.state.data;
      return data?.found && data.status === "active" ? 3000 : false;
    },
    queryFn: () => fetchInbox({ data: { token: token! } }),
  });

  useEffect(() => {
    if (inbox.data && inbox.data.found === false) {
      window.localStorage.removeItem(STORAGE_KEY);
      setToken(null);
    }
  }, [inbox.data]);

  const url = token && typeof window !== "undefined" ? `${window.location.origin}/wh/${token}` : "";

  const status = inbox.data && inbox.data.found ? inbox.data.status : null;
  const requests: WebhookRequestRecord[] =
    inbox.data && inbox.data.found ? inbox.data.requests : [];

  // Default the reading pane to the newest request once, without hijacking
  // the user's selection on later polls.
  const newestId = requests[0]?.id ?? null;
  useEffect(() => {
    if (!selectedId && newestId) setSelectedId(newestId);
  }, [newestId, selectedId]);

  const selected = requests.find((r) => r.id === selectedId) ?? null;
  const selectedBody = selected ? prettyBody(selected.body) : null;
  // Body wins when it's valid JSON; otherwise fall back to query params
  // (already always-valid JSON once non-empty, since we build that object ourselves).
  const compareJson =
    selected && selectedBody?.isJson
      ? selected.body
      : selected?.query
        ? queryToJson(selected.query)
        : null;

  const handleCompareJson = () => {
    if (!compareJson) return;
    window.sessionStorage.setItem(JSON_COMPARE_HANDOFF_KEY, compareJson);
    navigate({ to: "/json/compare" });
  };

  const handleDownload = async () => {
    if (!token) return;
    setDownloading(true);
    try {
      const result = await downloadInbox({ data: { token } });
      const blob = new Blob([JSON.stringify(result.requests, null, 2)], {
        type: "application/json",
      });
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = `webhook-${token}.json`;
      link.click();
      URL.revokeObjectURL(objectUrl);
      await queryClient.invalidateQueries({ queryKey: ["webhook-inbox", token] });
      toast.success("Downloaded — this inbox's data is now deleted from our servers");
    } catch {
      toast.error("Could not download. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

  const handleDelete = async () => {
    if (!token) return;
    if (
      !window.confirm(
        "Delete this webhook? Its URL will stop working immediately and any captured requests are deleted permanently.",
      )
    ) {
      return;
    }
    setDeleting(true);
    try {
      await deleteInbox({ data: { token } });
      window.localStorage.removeItem(STORAGE_KEY);
      setToken(null);
      setSelectedId(null);
      queryClient.removeQueries({ queryKey: ["webhook-inbox", token] });
      toast.success("Webhook deleted");
    } catch {
      toast.error("Could not delete. Please try again.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdRailLayout rails="single">
      <AdMobileAnchor />
      {/* Bottom padding reserves space for the fixed 320x50 mobile anchor so it never overlaps this section. */}
      <div className={cn("mx-auto max-w-5xl px-4 py-10", FEATURES.adSlots && "pb-[66px] lg:pb-10")}>
        <ToolJsonLd
          name="Webhook"
          description="Get a temporary webhook URL instantly and watch incoming requests arrive live: method, headers, body and timestamp. No signup, sessions expire automatically."
        />
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 sm:flex sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-muted text-primary">
              <Webhook className="size-5" />
            </span>
            <div className="min-w-0">
              <h1 className="truncate text-2xl font-bold sm:text-3xl">Webhook</h1>
              <p className="text-sm text-muted-foreground">
                A temporary endpoint for inspecting live webhook deliveries.
              </p>
            </div>
          </div>
        </div>

        {/* <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start"> */}
        <div className="mt-6 grid grid-cols-1 gap-4">
          <section className="card-surface p-5">
            <h2 className="text-sm font-semibold">Getting started</h2>
            <ol className="mt-3 space-y-1.5 text-sm text-muted-foreground">
              <li>1. Copy your unique URL below.</li>
              <li>
                2. Paste it into any service&apos;s webhook configuration (Stripe, GitHub, your own
                app).
              </li>
              <li>3. Send a test event — it appears here within a few seconds.</li>
            </ol>

            <div className="mt-4 flex items-start gap-2 rounded-md border border-amber-500/30 bg-amber-500/5 px-3 py-2.5 text-xs text-amber-800 dark:text-amber-500">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <p>
                Test events only. Anyone with this URL — and anyone who later gets the link — can
                see everything sent to it. Never point a production webhook carrying real customer
                data, API keys or secrets here.
              </p>
            </div>

            {token ? (
              <>
                <div className="mt-5 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto_auto] sm:items-center">
                  <code className="block overflow-x-auto rounded-md border border-border bg-background px-3 py-2.5 font-mono text-sm">
                    {url}
                  </code>
                  <CopyButton value={url} label="Copy URL" size="default" />
                  <Button
                    variant="secondary"
                    onClick={() => {
                      if (
                        status === "active" &&
                        requests.length > 0 &&
                        !window.confirm(
                          "This inbox is still active and has captured requests. Generate a new webhook URL anyway?",
                        )
                      ) {
                        return;
                      }
                      startSession();
                    }}
                    disabled={creating}
                  >
                    {creating ? <Loader2 className="animate-spin" /> : <Webhook />}
                    New webhook
                  </Button>
                  <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
                    {deleting ? <Loader2 className="animate-spin" /> : <Trash2 />}
                    Delete
                  </Button>
                </div>
                {status === "active" || status === null ? (
                  <p className="mt-3 text-xs text-muted-foreground">
                    Accepts GET, POST, PUT, PATCH and DELETE — up to 100 requests. This URL expires
                    in{" "}
                    <span className="text-foreground">
                      {inbox.data?.found ? expiresIn(inbox.data.expiresAt) : "…"}
                    </span>
                    , after which it stops accepting requests.
                  </p>
                ) : (
                  <p className="mt-3 text-xs text-muted-foreground">
                    This URL no longer accepts requests
                    {status === "archived"
                      ? " — it has expired or reached its 100-request cap."
                      : "."}
                  </p>
                )}
              </>
            ) : (
              <Button className="mt-5" onClick={startSession} disabled={creating}>
                {creating ? <Loader2 className="animate-spin" /> : <Webhook />}
                Generate my webhook URL
              </Button>
            )}
          </section>

          {/* <AdRectangle className="mx-auto" /> */}
        </div>

        {status === "archived" ? (
          <section className="card-surface mt-6 border-amber-500/30 bg-amber-500/5 p-5">
            <div className="flex items-start gap-3">
              <Archive className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-500" />
              <div className="min-w-0">
                <h2 className="text-sm font-semibold">This URL has expired</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Here&apos;s the data it captured before expiry ({requests.length} request
                  {requests.length === 1 ? "" : "s"}). Downloading removes it from our servers
                  permanently — you can only retrieve it once, and unclaimed data is purged 7 days
                  after expiry.
                </p>
                <Button className="mt-3" size="sm" onClick={handleDownload} disabled={downloading}>
                  {downloading ? <Loader2 className="animate-spin" /> : <Download />}
                  Download JSON
                </Button>
              </div>
            </div>
          </section>
        ) : null}

        {status === "downloaded" ? (
          <section className="card-surface mt-6 p-5">
            <div className="flex items-start gap-3">
              <Archive className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
              <div className="min-w-0">
                <h2 className="text-sm font-semibold">Already downloaded</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  This inbox&apos;s data was downloaded once and permanently deleted from our
                  servers. It can&apos;t be retrieved again.
                </p>
              </div>
            </div>
          </section>
        ) : null}

        <section className="mt-8" hidden={status === "downloaded"}>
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
                disabled={!token || requests.length === 0 || status !== "active"}
                onClick={async () => {
                  if (!token) return;
                  await clearInbox({ data: { token } });
                  setSelectedId(null);
                  await queryClient.invalidateQueries({ queryKey: ["webhook-inbox", token] });
                  toast.success("History cleared");
                }}
              >
                <Trash2 /> Clear
              </Button>
            </div>
          </div>

          {token && requests.length > 0 ? (
            <div className="sticky top-20 z-10 mt-4 flex items-center gap-2 rounded-md border border-border bg-background/95 px-3 py-2 shadow-sm backdrop-blur">
              <code className="min-w-0 flex-1 truncate font-mono text-xs text-muted-foreground">
                {url}
              </code>
              <CopyButton value={url} label="Copy URL" />
            </div>
          ) : null}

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
            <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[340px_minmax(0,1fr)] lg:items-start">
              <div className="flex min-w-0 flex-col gap-4">
                <ul className="card-surface max-h-[32rem] divide-y divide-border overflow-y-auto">
                  {requests.map((req) => (
                    <li key={req.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedId(req.id)}
                        className={cn(
                          "grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 px-3 py-2.5 text-left text-xs hover:bg-muted/50",
                          selectedId === req.id && "bg-muted",
                        )}
                      >
                        <span className="shrink-0 rounded-md bg-muted px-1.5 py-0.5 font-mono text-[10px] text-primary">
                          {req.method}
                        </span>
                        <span className="truncate font-mono text-muted-foreground">
                          {req.query ? `${req.path}${req.query}` : req.path}
                        </span>
                        <span className="shrink-0 text-muted-foreground">
                          {relativeTime(req.created_at)}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="card-surface min-w-0 p-5 lg:sticky lg:top-32">
                {selected && selectedBody ? (
                  <>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <p className="font-mono text-xs text-muted-foreground">
                        {new Date(selected.created_at).toLocaleString()}
                        {selected.source_ip ? ` · from ${selected.source_ip}` : ""}
                      </p>
                      {FEATURES.jsonCompare ? (
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={!compareJson}
                          onClick={handleCompareJson}
                          title={
                            compareJson
                              ? undefined
                              : "Neither the body nor the query params are valid JSON"
                          }
                        >
                          <GitCompare /> Compare JSON
                        </Button>
                      ) : null}
                    </div>

                    {selected.query ? (
                      <div className="mt-4">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-semibold">Query params</p>
                          <CopyButton value={queryToJson(selected.query)} label="Copy as JSON" />
                        </div>
                        <pre className="mt-2 max-h-56 overflow-auto rounded-md bg-background p-3 font-mono text-xs whitespace-pre-wrap break-words">
                          <code>
                            <JsonHighlight code={queryToJson(selected.query)} />
                          </code>
                        </pre>
                      </div>
                    ) : null}

                    <div className="mt-4">
                      <p className="text-xs font-semibold">Headers</p>
                      <pre className="mt-2 max-h-56 overflow-auto rounded-md bg-background p-3 font-mono text-xs whitespace-pre-wrap break-words">
                        <code>
                          {Object.entries(selected.headers)
                            .map(([k, v]) => `${k}: ${v}`)
                            .join("\n")}
                        </code>
                      </pre>
                    </div>

                    <div className="mt-4">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold">
                          Body{" "}
                          {selectedBody.isJson ? (
                            <span className="text-muted-foreground">(JSON)</span>
                          ) : null}
                        </p>
                        <CopyButton value={selected.body} label="Copy raw payload" />
                      </div>
                      <pre className="mt-2 max-h-96 overflow-auto rounded-md bg-background p-3 font-mono text-xs whitespace-pre-wrap break-words">
                        <code>
                          {selectedBody.isJson ? (
                            <JsonHighlight code={selectedBody.text} />
                          ) : (
                            selectedBody.text || "(empty body)"
                          )}
                        </code>
                      </pre>
                    </div>
                  </>
                ) : (
                  <div className="flex min-h-[200px] items-center justify-center text-center text-sm text-muted-foreground">
                    Select a request from the list to inspect its headers and body.
                  </div>
                )}
              </div>
            </div>
          )}
        </section>

        <AdBanner maxWidthClassName="max-w-5xl" />

        <p className="mt-8 text-xs text-muted-foreground">
          Requests sent to your temporary URL are stored so you can inspect them — method, path,
          query string, headers, body and the sending IP address. After 7 days (or 100 requests,
          whichever comes first) the URL stops accepting new requests, but captured data stays
          available for one JSON download — which then deletes it immediately. Undownloaded data is
          purged automatically 7 days after expiry. Authorization, Cookie, Proxy-Authorization,
          X-Api-Key and X-Auth-Token headers are redacted the instant a request arrives; the body
          itself is stored and shown exactly as received, so avoid sending real secrets in it.
        </p>
      </div>

      <ContentSection title="What is a Webhook?">
        <p>
          A webhook is how one service pushes data to another the moment something happens — a
          payment clears, a commit lands, a form is submitted — instead of you having to poll for
          it. The sending service needs a live URL to deliver that request to, which is a problem
          when you&apos;re still building the handler or just want to see the raw payload before you
          write any code against it.
        </p>
        <p>
          A Webhook solves that by giving you a disposable, publicly reachable URL that accepts any
          request and records exactly what arrived: method, headers, query string and body,
          timestamped and ready to inspect. Point a provider&apos;s webhook config at it and every
          delivery shows up here within a few seconds — no server, no tunneling tool, and no code
          required on your end.
        </p>
      </ContentSection>

      <ContentSection title="Why use this Webhook">
        <p>
          Unlike a purely client-side tool, capturing deliveries has to happen server-side —
          there&apos;s no way to receive an HTTP request without something listening for it. That
          data is treated as disposable: Authorization, Cookie, Proxy-Authorization, X-Api-Key and
          X-Auth-Token headers are redacted the moment a request arrives, while everything else —
          method, path, query string, body and the sending IP address — is stored exactly as
          received so you can inspect it faithfully. The URL stops accepting new deliveries after 7
          days or 100 requests (whichever comes first), and the captured data can be retrieved
          exactly once as a JSON download, which deletes it immediately afterward. Anything never
          claimed is purged automatically 7 days after expiry, so nothing lingers indefinitely.
        </p>
        <p>
          There&apos;s no signup, no account, and no limit on how many URLs you generate. The
          request list updates live as deliveries arrive, and a captured body or query string can be
          sent straight into the JSON Compare tool to diff it against an expected payload without
          retyping anything.
        </p>
      </ContentSection>

      <ContentSection title="Checking signatures and retries">
        <p>
          Most providers sign their webhook payloads with an HMAC header so you can verify a request
          genuinely came from them, and most integration bugs in the first hour of a new webhook
          come down to a signature that doesn&apos;t verify — usually because the raw request body
          got re-serialized somewhere before verification code saw it, which changes the exact bytes
          the signature was computed over. Inspecting the literal header name and the literal raw
          body here, before writing any verification code, lets you confirm the signature format and
          reproduce the calculation by hand.
        </p>
        <p>
          Providers also retry failed deliveries on their own schedule, sometimes with the same
          idempotency key and sometimes with a new one. Watching two or three retries land against
          this URL — rather than guessing from documentation — tells you exactly what a production
          handler needs to dedupe on. See{" "}
          <a
            href="/blog/testing-webhooks-locally-without-exposing-your-machine"
            className="text-primary underline"
          >
            testing webhooks locally
          </a>{" "}
          for a longer walkthrough of both.
        </p>
      </ContentSection>

      <AdBanner />

      <ContentSection title="How to use it">
        <ol className="list-decimal space-y-2 pl-5">
          <li>
            Press <strong>Generate my webhook URL</strong> above and copy it — it accepts GET, POST,
            PUT, PATCH and DELETE.
          </li>
          <li>
            Paste it into the sending service&apos;s webhook configuration (Stripe, GitHub, a
            payment gateway, or your own app&apos;s outgoing HTTP client).
          </li>
          <li>
            Trigger the event — a test payment, a test commit push, a test signup — and watch it
            appear in the request list within a few seconds.
          </li>
          <li>
            Select a request to inspect its query params, headers and body, or press{" "}
            <strong>Compare JSON</strong> to diff its payload against an expected one.
          </li>
          <li>
            Once you&apos;re done, press <strong>Download JSON</strong> on the archived URL to save
            everything captured before it&apos;s deleted — useful as a fixture for local tests or
            bug reports.
          </li>
        </ol>
      </ContentSection>

      <RelatedTools exclude="/webhook" />

      <AdBanner />

      <FaqSection
        title="Webhook FAQ"
        items={[
          {
            q: "Is my data sent to a server?",
            a: "Yes — receiving an HTTP request from an external service requires something listening for it, so captured requests (method, path, query string, headers, body and the sending IP address) are stored temporarily on the server rather than staying purely in your browser. Authorization, Cookie, Proxy-Authorization, X-Api-Key and X-Auth-Token headers are redacted the instant a request arrives; the body itself is stored and shown exactly as received, so avoid sending real secrets in it.",
          },
          {
            q: "How long does the URL stay active?",
            a: "Up to 7 days or 100 captured requests, whichever comes first. After that it stops accepting new deliveries and moves to an archived state.",
          },
          {
            q: "Can I still get my data after the URL expires?",
            a: "Yes, once. An expired (archived) URL shows a Download JSON button that exports everything it captured and permanently deletes it from the server in the same action — it can't be downloaded a second time.",
          },
          {
            q: "What happens to data nobody downloads?",
            a: "It's purged automatically 7 days after the URL expires, whether or not anyone ever comes back for it.",
          },
          {
            q: "Can I compare a captured payload against what I expected?",
            a: "Yes — select a request and press Compare JSON. It sends the body (or the query params if the body isn't JSON) to the JSON Compare tool so you can diff it against a fixture.",
          },
          {
            q: "Is there a usage limit or cost?",
            a: "No signup and no cost. You can generate as many webhook URLs as you like; each one is independently capped at 7 days / 100 requests.",
          },
        ]}
      />

      <AdBanner />
    </AdRailLayout>
  );
}
