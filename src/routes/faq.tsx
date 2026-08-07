import { createFileRoute } from "@tanstack/react-router";
import { FaqSection, RelatedTools } from "@/components/tools/ToolPage";

export const Route = createFileRoute("/faq")({
  head: ({ match }) => ({
    meta: [
      { title: "FAQ — a2zutil.dev Online Tools" },
      {
        name: "description",
        content:
          "Answers about a2zutil.dev: pricing, accounts, privacy of your pasted data, available tools and how the Webhook works.",
      },
      { property: "og:title", content: "FAQ — a2zutil.dev" },
      {
        property: "og:description",
        content: "Common questions about a2zutil.dev tools.",
      },
      { property: "og:url", content: `${match.context.origin}/faq` },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: `${match.context.origin}/faq` }],
  }),
  component: FaqPage,
});

function FaqPage() {
  return (
    <>
      <div className="border-b border-border">
        <div className="mx-auto max-w-3xl px-4 pt-12 pb-8">
          <h1 className="text-3xl font-bold sm:text-4xl">Frequently asked questions</h1>
          <p className="mt-3 text-muted-foreground">
            Everything people usually ask about a2zutil.dev.
          </p>
        </div>
      </div>

      <FaqSection
        title="General"
        items={[
          {
            q: "Is a2zutil.dev really free?",
            a: "Yes — every tool currently on the site is free to use, with no trial, no usage limits and no signup.",
          },
          {
            q: "Do I need an account?",
            a: "No. There is no signup and no login anywhere on the site — every tool works anonymously the moment the page loads.",
          },
          {
            q: "Is my pasted data stored?",
            a: "No for the formatters — they process everything locally in your browser and never send your input anywhere. The Webhook and temporary email inbox are exceptions: deliveries sent to your temporary URL or address are stored briefly so you can inspect them, then expire. The BIN checker is the other exception — it sends only the first 6-8 digits of a card number to a third-party lookup API, never a full card number.",
          },
          {
            q: "Which tools are available?",
            a: "A JSON formatter and validator, a JSON to CSV converter, a JSON compare/diff tool, a SQL formatter, a case converter, a Base64 encoder/decoder, a URL encoder/decoder, a UUID v4 generator, a Text Transform tool, Find & Replace, a BIN/IIN checker, a temporary email inbox, and a live Webhook.",
          },
          {
            q: "Does it work on mobile?",
            a: "Yes. Every page is built mobile-first, which matters because a lot of quick checks happen on a phone.",
          },
          {
            q: "Does it work offline?",
            a: "Once a page has loaded, the formatter tools keep working without a network connection because all processing is local. The Webhook, temporary email inbox and BIN checker need a connection.",
          },
          {
            q: "Can I use it for work data?",
            a: "The formatters never transmit your input, so they are safe for internal payloads and queries. As always, avoid pasting live secrets or credentials anywhere, here included.",
          },
          {
            q: "Do you show ads or track me?",
            a: "There is no user tracking of tool inputs. Tool areas are kept free of clutter so the utilities stay fast.",
          },
          {
            q: "How long does a webhook session last?",
            a: "Up to 7 days or 100 captured requests, whichever comes first. After that it stops accepting new deliveries and moves to an archived state; the page shows the exact remaining time while a session is active.",
          },
          {
            q: "How do I suggest a tool?",
            a: "Use the Request a tool button on any page, or email it in via the contact page. Tools are prioritised by how often people need them — a JWT decoder and Unix timestamp converter are already in progress.",
          },
        ]}
      />

      <RelatedTools />
    </>
  );
}
