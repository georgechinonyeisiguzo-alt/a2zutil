import { createFileRoute, notFound } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import {
  Archive,
  ChevronDown,
  Download,
  Inbox,
  Loader2,
  Mail,
  Paperclip,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/tools/CopyButton";
import { ToolJsonLd } from "@/components/tools/ToolPage";
import {
  clearEmailInbox,
  createEmailInbox,
  deleteEmailInbox,
  downloadEmailInbox,
  getEmailInbox,
  type EmailMessageRecord,
} from "@/lib/email.functions";
import { AdBanner, AdRailLayout } from "@/components/ads/AdSlot";
import { FEATURES } from "@/lib/feature-flags";

export const Route = createFileRoute("/temp-email")({
  beforeLoad: () => {
    if (!FEATURES.tempEmail) throw notFound();
  },
  head: () => ({
    meta: [
      { title: "Temporary Email Address — Disposable Inbox — a2zutil.dev" },
      {
        name: "description",
        content:
          "Get a free temporary email address instantly and watch incoming mail arrive live. No signup, inboxes expire automatically. Built for testing, not for bypassing signup verification.",
      },
      { property: "og:title", content: "Temporary Email Address — a2zutil.dev" },
      {
        property: "og:description",
        content: "A disposable inbox for testing, with live inspection of every incoming email.",
      },
      { property: "og:url", content: "/temp-email" },
      { property: "og:type", content: "article" },
    ],
    links: [{ rel: "canonical", href: "/temp-email" }],
  }),
  component: TempEmailPage,
});

const STORAGE_KEY = "a2zutil.dev.temp-email.token";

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
  const days = Math.floor(diff / 86_400_000);
  const h = Math.floor((diff % 86_400_000) / 3_600_000);
  return days > 0 ? `${days}d ${h}h` : `${Math.max(1, h)}h`;
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function TempEmailPage() {
  const [token, setToken] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [view, setView] = useState<"text" | "html">("text");
  const queryClient = useQueryClient();

  const create = useServerFn(createEmailInbox);
  const fetchInbox = useServerFn(getEmailInbox);
  const clearInbox = useServerFn(clearEmailInbox);
  const downloadInbox = useServerFn(downloadEmailInbox);
  const deleteInbox = useServerFn(deleteEmailInbox);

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
      toast.error("Could not create an address. Please try again.");
    } finally {
      setCreating(false);
    }
  };

  const inbox = useQuery({
    queryKey: ["email-inbox", token],
    enabled: Boolean(token),
    refetchInterval: (query) => {
      const data = query.state.data;
      return data?.found && data.status === "active" ? 4000 : false;
    },
    queryFn: () => fetchInbox({ data: { token: token! } }),
  });

  useEffect(() => {
    if (inbox.data && inbox.data.found === false) {
      window.localStorage.removeItem(STORAGE_KEY);
      setToken(null);
    }
  }, [inbox.data]);

  const address = inbox.data && inbox.data.found ? inbox.data.address : "";
  const status = inbox.data && inbox.data.found ? inbox.data.status : null;
  const messages: EmailMessageRecord[] = inbox.data && inbox.data.found ? inbox.data.messages : [];

  const handleDownload = async () => {
    if (!token) return;
    setDownloading(true);
    try {
      const result = await downloadInbox({ data: { token } });
      const blob = new Blob([JSON.stringify(result.messages, null, 2)], {
        type: "application/json",
      });
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = `temp-email-${token}.json`;
      link.click();
      URL.revokeObjectURL(objectUrl);
      await queryClient.invalidateQueries({ queryKey: ["email-inbox", token] });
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
        "Delete this address? It will stop accepting mail immediately and any captured messages are deleted permanently.",
      )
    ) {
      return;
    }
    setDeleting(true);
    try {
      await deleteInbox({ data: { token } });
      window.localStorage.removeItem(STORAGE_KEY);
      setToken(null);
      setOpenId(null);
      queryClient.removeQueries({ queryKey: ["email-inbox", token] });
      toast.success("Address deleted");
    } catch {
      toast.error("Could not delete. Please try again.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdRailLayout>
      <div className="mx-auto max-w-5xl px-4 py-10">
        <ToolJsonLd
          name="Temporary Email Address"
          description="Get a free temporary email address instantly and watch incoming mail arrive live. No signup, inboxes expire automatically."
        />
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 sm:flex sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-muted text-primary">
              <Mail className="size-5" />
            </span>
            <div className="min-w-0">
              <h1 className="truncate text-2xl font-bold sm:text-3xl">Temporary Email</h1>
              <p className="text-sm text-muted-foreground">
                A disposable inbox for inspecting live incoming email.
              </p>
            </div>
          </div>
        </div>

        <section className="card-surface mt-6 p-5">
          <h2 className="text-sm font-semibold">Getting started</h2>
          <ol className="mt-3 space-y-1.5 text-sm text-muted-foreground">
            <li>1. Generate an address below.</li>
            <li>2. Use it to sign up for a test account, or send it a test email.</li>
            <li>3. Incoming mail appears here within a few seconds.</li>
          </ol>

          {token ? (
            <>
              <div className="mt-5 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center">
                <code className="block overflow-x-auto rounded-md border-2 border-primary/50 bg-background px-3 py-2.5 font-mono text-sm">
                  {address || "…"}
                </code>
                <CopyButton value={address} label="Copy address" size="default" />
                <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
                  {deleting ? <Loader2 className="animate-spin" /> : <Trash2 />}
                  Delete
                </Button>
              </div>
              {status === "active" || status === null ? (
                <p className="mt-3 text-xs text-muted-foreground">
                  Accepts up to 100 messages. This address expires in{" "}
                  <span className="text-foreground">
                    {inbox.data?.found ? expiresIn(inbox.data.expiresAt) : "…"}
                  </span>
                  , after which it stops accepting mail.
                </p>
              ) : (
                <p className="mt-3 text-xs text-muted-foreground">
                  This address no longer accepts mail
                  {status === "archived"
                    ? " — it has expired or reached its 100-message cap."
                    : "."}
                </p>
              )}
            </>
          ) : (
            <Button className="mt-5" onClick={startSession} disabled={creating}>
              {creating ? <Loader2 className="animate-spin" /> : <Mail />}
              Generate my email address
            </Button>
          )}
        </section>

        {status === "archived" ? (
          <section className="card-surface mt-6 border-amber-500/30 bg-amber-500/5 p-5">
            <div className="flex items-start gap-3">
              <Archive className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-500" />
              <div className="min-w-0">
                <h2 className="text-sm font-semibold">This address has expired</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Here&apos;s the mail it captured before expiry ({messages.length} message
                  {messages.length === 1 ? "" : "s"}). Downloading removes it from our servers
                  permanently — you can only retrieve it once, and unclaimed data is purged 30 days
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
                  This inbox&apos;s mail was downloaded once and permanently deleted from our
                  servers. It can&apos;t be retrieved again.
                </p>
              </div>
            </div>
          </section>
        ) : null}

        <AdBanner />

        <section className="mt-8" hidden={status === "downloaded"}>
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
            <h2 className="min-w-0 truncate text-lg font-semibold">
              Messages{" "}
              <span className="font-mono text-sm text-muted-foreground">({messages.length})</span>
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
                disabled={!token || messages.length === 0 || status !== "active"}
                onClick={async () => {
                  if (!token) return;
                  await clearInbox({ data: { token } });
                  await queryClient.invalidateQueries({ queryKey: ["email-inbox", token] });
                  toast.success("Inbox cleared");
                }}
              >
                <Trash2 /> Clear
              </Button>
            </div>
          </div>

          {!token ? (
            <p className="card-surface mt-4 p-8 text-center text-sm text-muted-foreground">
              Generate an address above to start listening.
            </p>
          ) : messages.length === 0 ? (
            <div className="card-surface mt-4 p-10 text-center">
              <Inbox className="mx-auto size-6 text-muted-foreground" />
              <p className="mt-3 text-sm text-muted-foreground">
                Waiting for the first email… this page checks every few seconds.
              </p>
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {messages.map((msg) => {
                const open = openId === msg.id;
                return (
                  <li key={msg.id} className="card-surface overflow-hidden">
                    <button
                      type="button"
                      onClick={() => {
                        setOpenId(open ? null : msg.id);
                        setView("text");
                      }}
                      className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 text-left hover:bg-muted/50"
                    >
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate text-sm font-medium">
                          {msg.subject || "(no subject)"}
                        </span>
                        <span className="truncate font-mono text-xs text-muted-foreground">
                          {msg.from_address}
                        </span>
                      </span>
                      <span className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
                        {msg.attachments.length > 0 ? <Paperclip className="size-3.5" /> : null}
                        {relativeTime(msg.created_at)}
                        <ChevronDown
                          className={`size-4 transition-transform ${open ? "rotate-180" : ""}`}
                        />
                      </span>
                    </button>

                    {open ? (
                      <div className="border-t border-border px-4 py-4">
                        <p className="font-mono text-xs text-muted-foreground">
                          {new Date(msg.created_at).toLocaleString()} · to {msg.to_address}
                        </p>

                        {msg.attachments.length > 0 ? (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {msg.attachments.map((a, i) => (
                              <span
                                key={i}
                                className="inline-flex items-center gap-1.5 rounded-md bg-background px-2 py-1 font-mono text-xs text-muted-foreground"
                              >
                                <Paperclip className="size-3" />
                                {a.filename} ({formatSize(a.size)})
                              </span>
                            ))}
                          </div>
                        ) : null}

                        <div className="mt-4">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex gap-1">
                              <Button
                                size="sm"
                                variant={view === "text" ? "default" : "secondary"}
                                onClick={() => setView("text")}
                                disabled={!msg.text_body}
                              >
                                Text
                              </Button>
                              <Button
                                size="sm"
                                variant={view === "html" ? "default" : "secondary"}
                                onClick={() => setView("html")}
                                disabled={!msg.html_body}
                              >
                                HTML
                              </Button>
                            </div>
                            <CopyButton
                              value={(view === "html" ? msg.html_body : msg.text_body) ?? ""}
                              label="Copy body"
                            />
                          </div>
                          {view === "html" && msg.html_body ? (
                            <iframe
                              title={`email-${msg.id}`}
                              sandbox=""
                              srcDoc={msg.html_body}
                              className="mt-2 h-96 w-full rounded-md border border-border bg-white"
                            />
                          ) : (
                            <pre className="mt-2 max-h-96 overflow-auto rounded-md bg-background p-3 font-mono text-xs whitespace-pre-wrap break-words">
                              <code>{msg.text_body || "(empty body)"}</code>
                            </pre>
                          )}
                        </div>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <AdBanner />

        <p className="mt-8 text-xs text-muted-foreground">
          Mail sent to your temporary address is stored so you can inspect it. After 7 days (or 100
          messages, whichever comes first) the address stops accepting new mail, but captured
          messages stay available for one JSON download — which then deletes them immediately.
          Undownloaded data is purged automatically 30 days after expiry. This is a testing tool:
          many signup forms actively reject known disposable-email domains, so it may not work as a
          bypass for email verification. HTML mail renders in a sandboxed frame with scripts
          disabled.
        </p>
      </div>
    </AdRailLayout>
  );
}
