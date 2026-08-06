import { createFileRoute } from "@tanstack/react-router";
import { FaqSection, RelatedTools } from "@/components/tools/ToolPage";

export const Route = createFileRoute("/faq")({
  head: ({ match }) => ({
    meta: [
      { title: "FAQ — a2zutil.dev Developer Tools" },
      {
        name: "description",
        content:
          "Answers about a2zutil.dev: pricing, accounts, privacy of your pasted data, available tools and how the Webhook works.",
      },
      { property: "og:title", content: "FAQ — a2zutil.dev" },
      {
        property: "og:description",
        content: "Common questions about a2zutil.dev developer tools.",
      },
      { property: "og:url", content: "/faq" },
      { property: "og:type", content: "article" },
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
            a: "Yes — every tool currently on the site is free to use, with no trial and no signup.",
          },
          {
            q: "Do I need an account?",
            a: "No. There is no signup and no login anywhere on the site.",
          },
          {
            q: "Is my pasted data stored?",
            a: "No for the formatters — they process everything locally in your browser. The Webhook stores incoming requests briefly so you can inspect them, and those expire with the session.",
          },
          {
            q: "Which tools are available?",
            a: "A JSON formatter and validator, a SQL formatter, a string & ID formatter with Base64, URL encoding and UUID generation, and a live Webhook.",
          },
          {
            q: "Does it work on mobile?",
            a: "Yes. Every page is built mobile-first, which matters because a lot of quick checks happen on a phone.",
          },
          {
            q: "Can I use it for work data?",
            a: "The formatters never transmit your input, so they are safe for internal payloads. As always, avoid pasting live secrets or credentials anywhere.",
          },
          {
            q: "How long does a webhook session last?",
            a: "Sessions last 24 hours. The page shows the exact remaining time while a session is active.",
          },
          {
            q: "How do I suggest a tool?",
            a: "Email it in via the contact page. Tools are prioritised by how often developers need them — a JWT decoder and Unix timestamp converter are already in progress.",
          },
        ]}
      />

      <RelatedTools />
    </>
  );
}
