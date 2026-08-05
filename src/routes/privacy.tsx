import { createFileRoute } from "@tanstack/react-router";
import { ContentSection } from "@/components/tools/ToolPage";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — a2zutil.dev" },
      {
        name: "description",
        content:
          "How a2zutil.dev handles your data: every tool except the webhook receiver runs locally in your browser, and webhook sessions expire automatically.",
      },
      { property: "og:title", content: "Privacy Policy — a2zutil.dev" },
      { property: "og:description", content: "How a2zutil.dev handles data across its tools." },
      { property: "og:url", content: "/privacy" },
      { property: "og:type", content: "article" },
    ],
    links: [{ rel: "canonical", href: "/privacy" }],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <>
      <div className="border-b border-border">
        <div className="mx-auto max-w-3xl px-4 pt-12 pb-8">
          <h1 className="text-3xl font-bold sm:text-4xl">Privacy policy</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Placeholder policy — review before relying on it for compliance purposes.
          </p>
        </div>
      </div>

      <ContentSection title="Tool input">
        <p>
          Every tool except the webhook receiver — the JSON formatter, SQL formatter, string & ID
          formatter, text transform tool and JSON ↔ CSV converter — processes everything locally in
          your browser. Nothing you paste into those tools is transmitted to or stored on any server.
        </p>
      </ContentSection>

      <ContentSection title="BIN checker">
        <p>
          The BIN checker is a partial exception: the first 6-8 digits you enter are sent directly
          from your browser to the third-party binlist.net lookup API. The rest of any card number is
          discarded before that request is made, and nothing is stored on our servers.
        </p>
      </ContentSection>

      <ContentSection title="Webhook receiver">
        <p>
          The webhook receiver is the one tool that stores data on our servers: it issues a temporary
          URL and stores the requests delivered to it — method, path, query string, headers, body and
          originating IP address — so they can be shown back to you. Authorization and cookie headers
          are redacted before storage. Sessions accept new requests for 7 days (or up to 100
          requests, whichever comes first), and you can clear the history at any time. Undownloaded
          data is purged automatically 30 days after a session expires.
        </p>
      </ContentSection>

      <ContentSection title="Accounts and cookies">
        <p>
          There are no user accounts. Your webhook session identifier is kept in your browser&apos;s
          local storage so the page can reconnect you to the same inbox; clearing site data removes
          it.
        </p>
      </ContentSection>
    </>
  );
}
