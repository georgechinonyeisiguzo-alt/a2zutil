import { createFileRoute } from "@tanstack/react-router";
import { ContentSection, RelatedTools } from "@/components/tools/ToolPage";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About a2zutil.dev — Free Tools for Developers" },
      {
        name: "description",
        content:
          "a2zutil.dev is a free, no-signup collection of developer utilities that run in your browser: formatters, encoders and a live webhook receiver.",
      },
      { property: "og:title", content: "About a2zutil.dev" },
      {
        property: "og:description",
        content: "Why a2zutil.dev exists and how the tools handle your data.",
      },
      { property: "og:url", content: "/about" },
      { property: "og:type", content: "article" },
    ],
    links: [{ rel: "canonical", href: "/about" }],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <>
      <div className="border-b border-border">
        <div className="mx-auto max-w-3xl px-4 pt-12 pb-8">
          <h1 className="text-3xl font-bold sm:text-4xl">About a2zutil.dev</h1>
          <p className="mt-3 text-muted-foreground">
            A small, fast toolkit for the everyday jobs that interrupt development work.
          </p>
        </div>
      </div>

      <ContentSection title="What this is">
        <p>
          a2zutil.dev collects the utilities developers reach for constantly — formatting a JSON
          response, untangling a query, converting a string, watching a webhook land — into one
          uncluttered site that loads instantly and asks nothing of you.
        </p>
        <p>
          There are no accounts, no usage limits, and no upsells. Open a tool, use it, close the tab.
        </p>
      </ContentSection>

      <ContentSection title="How your data is handled">
        <p>
          Every tool except the webhook receiver — the JSON formatter, SQL formatter, string & ID
          formatter, text transform tool and JSON ↔ CSV converter — runs entirely in your browser
          using client-side JavaScript. Your input is never transmitted, logged or stored anywhere.
          The BIN checker is a partial exception: it sends only the first 6-8 digits you enter to a
          third-party lookup API, directly from your browser.
        </p>
        <p>
          The webhook receiver is different by necessity: it needs a real server to receive requests
          from the outside world. Requests delivered to your temporary URL are stored so you can
          inspect them, and the session expires automatically. Authorization and cookie headers are
          redacted on arrival, and you should only ever send test events to it.
        </p>
      </ContentSection>

      <ContentSection title="What is next">
        <p>
          A JWT decoder, a Unix timestamp converter and a regex tester are the next tools in the
          queue. The bar for adding one is simple: it should be something a developer needs several
          times a week, and it should work without an account.
        </p>
      </ContentSection>

      <RelatedTools />
    </>
  );
}
