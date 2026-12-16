import { createFileRoute, notFound } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ChevronDown, Inbox, Loader2, Mail, Paperclip, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/tools/CopyButton";
import { ContentSection, FaqSection, RelatedTools, ToolJsonLd } from "@/components/tools/ToolPage";
import {
  clearEmailInbox,
  createEmailInbox,
  deleteEmailInbox,
  getEmailInbox,
  type EmailMessageRecord,
} from "@/lib/email.functions";
import { AdBanner, AdRailLayout } from "@/components/ads/AdSlot";
import { FEATURES } from "@/lib/feature-flags";

export const Route = createFileRoute("/temp-email")({
  beforeLoad: () => {
    if (!FEATURES.tempEmail) throw notFound();
  },
  head: ({ match }) => ({
    meta: [
      { title: "Free Online Temporary Email Address — Disposable Inbox — a2zutil.dev" },
      {
        name: "description",
        content:
          "Get a free temporary email address instantly and watch incoming mail arrive live. Ideal for quickly testing app flows like signup and email verification. No signup, inboxes expire and are deleted automatically.",
      },
      { property: "og:title", content: "Temporary Email Address — a2zutil.dev" },
      {
        property: "og:description",
        content:
          "A disposable inbox for testing app flows like signup and verification, with live inspection of every incoming email.",
      },
      { property: "og:url", content: `${match.context.origin}/temp-email` },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: `${match.context.origin}/temp-email` }],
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
  const [deleting, setDeleting] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [view, setView] = useState<"text" | "html">("text");
  const queryClient = useQueryClient();

  const create = useServerFn(createEmailInbox);
  const fetchInbox = useServerFn(getEmailInbox);
  const clearInbox = useServerFn(clearEmailInbox);
  const deleteInbox = useServerFn(deleteEmailInbox);

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) setToken(saved);
  }, []);

  const startSession = async () => {
    setCreating(true);
    try {
      const result = await create();
      if (!result.ok) {
        toast.error(
          result.reason === "capacity"
            ? "We're at today's capacity for new addresses. Please try again tomorrow."
            : "Too many addresses created from this device recently. Please wait a bit and try again.",
        );
        return;
      }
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
      return data?.found ? 4000 : false;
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
  const messages: EmailMessageRecord[] = inbox.data && inbox.data.found ? inbox.data.messages : [];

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
              <p className="mt-3 text-xs text-muted-foreground">
                Accepts up to 15 messages. This address expires in{" "}
                <span className="text-foreground">
                  {inbox.data?.found ? expiresIn(inbox.data.expiresAt) : "…"}
                </span>
                , after which it — and any mail it captured — is deleted automatically.
              </p>
            </>
          ) : (
            <Button className="mt-5" onClick={startSession} disabled={creating}>
              {creating ? <Loader2 className="animate-spin" /> : <Mail />}
              Generate my email address
            </Button>
          )}
        </section>

        {/* <AdBanner /> */}

        <section className="mt-8">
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
                disabled={!token || messages.length === 0}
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
          Mail sent to your temporary address is stored only so you can inspect it live. After 7
          days (or 15 messages, whichever comes first) the address and everything it captured are
          deleted automatically — there&apos;s no download step and no recovery window, so save
          anything you need before then. This is a testing tool: many signup forms actively reject
          known disposable-email domains, so it may not work as a bypass for email verification.
          HTML mail renders in a sandboxed frame with scripts disabled.
        </p>
      </div>

      <ContentSection title="What is a Temporary Email?">
        <p>
          A temporary email address is a disposable inbox you can hand out instead of your real one
          — for signing up to a service you&apos;re only testing, checking what a transactional
          email actually looks like, or keeping a throwaway address out of your main inbox entirely.
          It works like any other address: mail sent to it is delivered and shows up here.
        </p>
        <p>
          One of the most common uses is quickly testing your own app&apos;s flows — signup,
          password reset, email verification — without burning a real inbox on every test run.
          Generate an address, trigger the flow, and the email lands here in seconds.
        </p>
        <p>
          Unlike the client-side formatters on this site, receiving real email requires a server to
          accept the delivery, so this one is necessarily backed by temporary storage — the inbox is
          disposable by design rather than by convenience.
        </p>
      </ContentSection>

      <ContentSection title="Why use this Temporary Email">
        <p>
          The address is random-word based and unguessable — knowing it is what grants access to the
          inbox, so it&apos;s generated with enough randomness that nobody can stumble onto or
          brute-force your mail. The inbox stops accepting new mail after 7 days or 15 messages
          (whichever comes first), at which point it — and everything it captured — is deleted
          outright. There&apos;s no archive step and no recovery window: nothing about a disposable
          inbox is meant to persist.
        </p>
        <p>
          There&apos;s no signup, no account, and no limit on how many addresses you generate.
          Messages appear live as they arrive, and you can delete an address outright the moment
          you&apos;re done with it instead of waiting for it to expire.
        </p>
      </ContentSection>

      <ContentSection title="What this tool doesn't do">
        <h3 className="text-base font-semibold text-foreground">Receive-only, no replies</h3>
        <p>
          It&apos;s receive-only — there&apos;s no way to reply to or send mail from a generated
          address, because the point is inspecting incoming delivery, not running a full mailbox.
          Attachments are listed by filename and size so you can confirm one arrived, but attachment
          content itself isn&apos;t viewable or downloadable here.
        </p>
        <h3 className="text-base font-semibold text-foreground">
          Addresses are random and may get blocked by disposable-domain filters
        </h3>
        <p>
          Addresses are randomly generated, not chosen — you can&apos;t reserve a specific local
          part or a vanity address, and every address shares the same mail domain, which is exactly
          the kind of domain some signup forms specifically block. If a form rejects the address
          outright, that&apos;s the form&apos;s disposable-domain filter working as intended, not a
          bug here.
        </p>
      </ContentSection>

      <ContentSection title="How to use it">
        <ol className="list-decimal space-y-2 pl-5">
          <li>
            Press <strong>Generate my email address</strong> above and copy it.
          </li>
          <li>
            Use it to sign up for a test account, trigger a verification email, or have someone send
            it a test email.
          </li>
          <li>Incoming mail appears in the message list within a few seconds.</li>
          <li>
            Select a message to read its text or HTML body; any attachments are listed by filename
            and size (attachment content isn&apos;t currently viewable or downloadable here).
          </li>
          <li>
            Press <strong>Delete</strong> at any point to discard the address immediately —
            otherwise it&apos;s deleted automatically, along with anything it captured, once it
            expires or hits the message cap.
          </li>
        </ol>
      </ContentSection>

      <RelatedTools exclude="/temp-email" related={["/webhook", "/bin-checker", "/find-replace"]} />

      <AdBanner />

      <FaqSection
        title="Temporary Email FAQ"
        items={[
          {
            q: "Is my data sent to a server?",
            a: "Yes — receiving email requires something listening for the delivery, so captured messages are stored temporarily on the server rather than staying purely in your browser.",
          },
          {
            q: "How long does the address stay active?",
            a: "Up to 7 days or 15 captured messages, whichever comes first.",
          },
          {
            q: "What happens when the address expires?",
            a: "It's deleted automatically — the address and every message it captured — with no download step and no way to recover it afterward. Save anything you need from a message before expiry.",
          },
          {
            q: "Can I delete an address before it expires?",
            a: "Yes — press Delete next to the address. It stops accepting mail immediately and any captured messages are deleted permanently, with no way to recover them afterward.",
          },
          {
            q: "Can I use this to test my app's signup or verification flow?",
            a: "Yes — that's one of the most common uses. Generate an address, point your app's signup or verification email at it, and the message shows up here within a few seconds so you can inspect exactly what was sent.",
          },
          {
            q: "Can I use this to bypass email verification?",
            a: "You can try, but many signup forms actively reject known disposable-email domains, so it isn't reliable for that. This tool is built for testing what your own transactional email looks like, not for evading verification.",
          },
          {
            q: "Is there a usage limit or cost?",
            a: "No signup and no cost. You can generate as many addresses as you like; each one is independently capped at 7 days / 15 messages.",
          },
        ]}
      />

      <AdBanner />
    </AdRailLayout>
  );
}
