import { createFileRoute } from "@tanstack/react-router";
import { ContentSection } from "@/components/tools/ToolPage";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Use — a2zutil.dev" },
      {
        name: "description",
        content: "Terms covering acceptable use of the free a2zutil.dev developer tools.",
      },
      { property: "og:title", content: "Terms of Use — a2zutil.dev" },
      { property: "og:description", content: "Acceptable use of the a2zutil.dev developer tools." },
      { property: "og:url", content: "/terms" },
      { property: "og:type", content: "article" },
    ],
    links: [{ rel: "canonical", href: "/terms" }],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <>
      <div className="border-b border-border">
        <div className="mx-auto max-w-3xl px-4 pt-12 pb-8">
          <h1 className="text-3xl font-bold sm:text-4xl">Terms of use</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Placeholder terms — review before relying on them.
          </p>
        </div>
      </div>

      <ContentSection title="Use of the tools">
        <p>
          a2zutil.dev is provided free of charge and as-is, without warranty of any kind. You are
          responsible for verifying any output before using it in production systems.
        </p>
      </ContentSection>

      <ContentSection title="Acceptable use">
        <p>
          Do not use the webhook receiver to receive production traffic containing other
          people&apos;s personal data, to relay abusive traffic, or to attempt to overwhelm the
          service. Temporary inboxes may be rate-limited or removed at any time.
        </p>
      </ContentSection>

      <ContentSection title="Availability">
        <p>
          Availability is best-effort. Tools, endpoints and stored webhook sessions may change or be
          removed without notice.
        </p>
      </ContentSection>
    </>
  );
}
