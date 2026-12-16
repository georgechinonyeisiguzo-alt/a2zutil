import { createFileRoute } from "@tanstack/react-router";
import { Mail } from "lucide-react";
import { ContentSection, RelatedTools } from "@/components/tools/ToolPage";

const CONTACT_EMAIL = "chetamdavies@gmail.com";

export const Route = createFileRoute("/contact")({
  head: ({ match }) => ({
    meta: [
      { title: "Contact — a2zutil.dev" },
      {
        name: "description",
        content:
          "Get in touch about a2zutil.dev — report a bug, suggest a tool, or ask a privacy question.",
      },
      { property: "og:title", content: "Contact — a2zutil.dev" },
      { property: "og:description", content: "How to reach a2zutil.dev." },
      { property: "og:url", content: `${match.context.origin}/contact` },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: `${match.context.origin}/contact` }],
  }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <>
      <div className="border-b border-border">
        <div className="mx-auto max-w-3xl px-4 pt-12 pb-8">
          <h1 className="text-3xl font-bold sm:text-4xl">Contact</h1>
          <p className="mt-3 text-muted-foreground">
            Bug reports, tool suggestions, and privacy questions all go to the same place.
          </p>
        </div>
      </div>

      <ContentSection title="Get in touch">
        <p>
          There is no support ticket system — email directly and expect a reply from a person, not a
          bot.
        </p>
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="mt-2 inline-flex items-center gap-2 font-mono text-sm text-primary underline underline-offset-4"
        >
          <Mail className="size-4" />
          {CONTACT_EMAIL}
        </a>
      </ContentSection>

      <ContentSection title="What to include">
        <p>
          For a bug report: which tool, what you entered, and what you expected instead of what
          happened. For a tool suggestion: what the tool should do and roughly how often you&apos;d
          use it. For anything about the{" "}
          <a href="/privacy" className="text-primary underline">
            Privacy Policy
          </a>{" "}
          or your data, say which tool it concerns.
        </p>
      </ContentSection>

      <RelatedTools />
    </>
  );
}
