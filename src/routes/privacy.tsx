import { createFileRoute } from "@tanstack/react-router";
import { ContentSection } from "@/components/tools/ToolPage";

export const Route = createFileRoute("/privacy")({
  head: ({ match }) => ({
    meta: [
      { title: "Privacy Policy — a2zutil.dev" },
      {
        name: "description",
        content:
          "How a2zutil.dev handles your data: most tools run locally in your browser, the BIN checker, Temporary Email and Webhook sessions expire automatically, and advertising use is disclosed.",
      },
      { property: "og:title", content: "Privacy Policy — a2zutil.dev" },
      { property: "og:description", content: "How a2zutil.dev handles data across its tools." },
      { property: "og:url", content: `${match.context.origin}/privacy` },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: `${match.context.origin}/privacy` }],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <>
      <div className="border-b border-border">
        <div className="mx-auto max-w-3xl px-4 pt-12 pb-8">
          <h1 className="text-3xl font-bold sm:text-4xl">Privacy policy</h1>
          <p className="mt-3 text-sm text-muted-foreground">Last updated August 6, 2026.</p>
        </div>
      </div>

      <ContentSection title="Tool input">
        <p>
          Every tool except the BIN checker, Temporary Email and the Webhook — the JSON formatter,
          SQL formatter, string & ID formatter, text transform tool, JSON ↔ CSV converter and JSON
          compare — processes everything locally in your browser. Nothing you paste into those tools
          is transmitted to or stored on any server.
        </p>
      </ContentSection>

      <ContentSection title="BIN checker">
        <p>
          The BIN checker is a partial exception: the first 6-8 digits you enter are sent directly
          from your browser to the third-party binlist.net lookup API. The rest of any card number
          is discarded before that request is made, and nothing is stored on our servers. This tool
          identifies a card&apos;s issuer, network and country — it does not validate whether a card
          number is real or usable.
        </p>
      </ContentSection>

      <ContentSection title="Temporary Email">
        <p>
          The Temporary Email tool stores data on our servers by necessity: it issues a disposable
          address and stores mail delivered to it — headers, body and attachments — so it can be
          shown back to you. An address accepts new mail for 7 days or 15 messages, whichever comes
          first, after which the address and everything it captured are deleted automatically. There
          is no download step and no recovery window — once an address expires or is deleted, its
          mail cannot be retrieved. HTML mail is rendered in a sandboxed frame with scripts
          disabled.
        </p>
      </ContentSection>

      <ContentSection title="Webhook">
        <p>
          The Webhook is the other tool that stores data on our servers: it issues a temporary URL
          and stores the requests delivered to it — method, path, query string, headers, body and
          originating IP address — so they can be shown back to you. Authorization, Cookie,
          Proxy-Authorization, X-Api-Key and X-Auth-Token headers are redacted before storage; the
          body itself is stored exactly as received. Sessions accept new requests for 7 days (or up
          to 100 requests, whichever comes first), and you can clear the history at any time.
          Undownloaded data is purged automatically 7 days after a session expires.
        </p>
      </ContentSection>

      <ContentSection title="Advertising and cookies">
        <p>
          This site reserves space for ads served by Google AdSense. No ads are being served yet —
          the ad slots currently render as empty placeholders. Once enabled, AdSense may set cookies
          and use similar technologies to serve and measure ads, including ads based on your prior
          visits to this or other websites. You can opt out of personalized advertising via{" "}
          <a
            href="https://adssettings.google.com"
            target="_blank"
            rel="noreferrer"
            className="text-primary underline"
          >
            Google&apos;s Ads Settings
          </a>{" "}
          or{" "}
          <a
            href="https://www.aboutads.info/choices"
            target="_blank"
            rel="noreferrer"
            className="text-primary underline"
          >
            aboutads.info/choices
          </a>
          . Visitors in the EEA, UK and Switzerland will be shown a consent prompt before any
          personalized ad cookies are set, once ads are enabled. None of this affects tool input,
          which is never used for ad targeting.
        </p>
      </ContentSection>

      <ContentSection title="Accounts and cookies">
        <p>
          There are no user accounts. Your webhook or temporary-email session identifier is kept in
          your browser&apos;s local storage so the page can reconnect you to the same session;
          clearing site data removes it.
        </p>
      </ContentSection>

      <ContentSection title="Contact">
        <p>
          Questions about this policy or your data go to{" "}
          <a href="/contact" className="text-primary underline">
            the contact page
          </a>
          .
        </p>
      </ContentSection>
    </>
  );
}
