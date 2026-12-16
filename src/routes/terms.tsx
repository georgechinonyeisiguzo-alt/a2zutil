import { createFileRoute } from "@tanstack/react-router";
import { ContentSection } from "@/components/tools/ToolPage";

export const Route = createFileRoute("/terms")({
  head: ({ match }) => ({
    meta: [
      { title: "Terms of Use — a2zutil.dev" },
      {
        name: "description",
        content: "Terms covering acceptable use of the free a2zutil.dev tools.",
      },
      { property: "og:title", content: "Terms of Use — a2zutil.dev" },
      { property: "og:description", content: "Acceptable use of the a2zutil.dev tools." },
      { property: "og:url", content: `${match.context.origin}/terms` },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: `${match.context.origin}/terms` }],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <>
      <div className="border-b border-border">
        <div className="mx-auto max-w-3xl px-4 pt-12 pb-8">
          <h1 className="text-3xl font-bold sm:text-4xl">Terms of use</h1>
          <p className="mt-3 text-sm text-muted-foreground">Last updated August 6, 2026.</p>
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
          Do not use the Webhook to receive production traffic containing other people&apos;s
          personal data, to relay abusive traffic, or to attempt to overwhelm the service. Do not
          use Temporary Email to receive spam, illegal, or abusive content, or to impersonate
          someone else — you are responsible for what you cause to be sent to an inbox you generate.
          Temporary inboxes and webhook sessions may be rate-limited or removed at any time.
        </p>
      </ContentSection>

      <ContentSection title="Advertising">
        <p>
          This site is, or may become, supported by third-party advertising (currently Google
          AdSense). Ads are served by the ad network and a2zutil.dev does not control or vet their
          content; report anything inappropriate via{" "}
          <a href="/contact" className="text-primary underline">
            the contact page
          </a>
          .
        </p>
      </ContentSection>

      <ContentSection title="Availability">
        <p>
          Availability is best-effort. Tools, endpoints and stored webhook or temp-email sessions
          may change or be removed without notice.
        </p>
      </ContentSection>

      <ContentSection title="Contact">
        <p>
          Questions about these terms go to{" "}
          <a href="/contact" className="text-primary underline">
            the contact page
          </a>
          .
        </p>
      </ContentSection>
    </>
  );
}
