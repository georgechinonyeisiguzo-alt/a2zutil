import { createFileRoute } from "@tanstack/react-router";
import { ContentSection } from "@/components/tools/ToolPage";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — devbench" },
      {
        name: "description",
        content:
          "How devbench handles your data: formatters run locally in your browser, and webhook receiver sessions expire automatically.",
      },
      { property: "og:title", content: "Privacy Policy — devbench" },
      { property: "og:description", content: "How devbench handles data across its tools." },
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
          The JSON formatter, SQL formatter and string & ID formatter process everything locally in
          your browser. Nothing you paste into those tools is transmitted to or stored on any server.
        </p>
      </ContentSection>

      <ContentSection title="Webhook receiver">
        <p>
          The webhook receiver issues a temporary URL and stores the requests delivered to it —
          method, path, query string, headers, body and originating IP address — so they can be shown
          back to you. Authorization and cookie headers are redacted before storage. Sessions expire
          after 24 hours and you can clear the history at any time.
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
