import { createFileRoute, notFound } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { FEATURES } from "@/lib/feature-flags";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { CopyButton } from "@/components/tools/CopyButton";
import {
  ContentSection,
  FaqSection,
  HowToUse,
  RelatedTools,
  ToolHero,
} from "@/components/tools/ToolPage";
import { ToolTabs } from "@/components/tools/ToolTabs";
import { Tablist } from "@/components/tools/Tablist";
import { textToolTabs } from "@/lib/text-tool-tabs";
import { urlDecode, urlEncode } from "@/lib/string-tools";
import { STRING_TOOLS_SHARED_INPUT_KEY } from "@/lib/string-tools-shared-input";
import { AdBanner, AdRailLayout } from "@/components/ads/AdSlot";

type Direction = "encode" | "decode";

export const Route = createFileRoute("/url-encoder-decoder")({
  validateSearch: (search: Record<string, unknown>): { dir?: Direction | undefined } => ({
    dir:
      search["dir"] === "encode" || search["dir"] === "decode"
        ? (search["dir"] as Direction)
        : undefined,
  }),
  beforeLoad: () => {
    if (!FEATURES.stringIdFormatter) throw notFound();
  },
  head: ({ match }) => ({
    meta: [
      { title: "Free Online URL Encoder & Decoder — a2zutil.dev" },
      {
        name: "description",
        content:
          "Percent-encode or decode a URL component — query parameters, path segments — entirely in your browser.",
      },
      { property: "og:title", content: "URL Encoder / Decoder — a2zutil.dev" },
      {
        property: "og:description",
        content: "Percent-encode and decode URL components, free and private.",
      },
      { property: "og:url", content: `${match.context.origin}/url-encoder-decoder` },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: `${match.context.origin}/url-encoder-decoder` }],
  }),
  component: UrlEncoderPage,
});

function UrlEncoderPage() {
  const { dir: dirParam } = Route.useSearch();
  const navigate = Route.useNavigate();
  const direction = dirParam ?? "encode";
  const setDirection = (next: Direction) =>
    navigate({ search: (prev) => ({ ...prev, dir: next }) });

  const [input, setInput] = useState("hello a2zutil.dev world");

  useEffect(() => {
    const carried = window.sessionStorage.getItem(STRING_TOOLS_SHARED_INPUT_KEY);
    if (carried) setInput(carried);
  }, []);

  const updateInput = (value: string) => {
    setInput(value);
    window.sessionStorage.setItem(STRING_TOOLS_SHARED_INPUT_KEY, value);
  };

  const transformed = useMemo(() => {
    if (!input) return { value: "", error: "" };
    try {
      return { value: direction === "encode" ? urlEncode(input) : urlDecode(input), error: "" };
    } catch {
      return { value: "", error: `Could not ${direction} that input — check it is valid.` };
    }
  }, [input, direction]);

  return (
    <>
      <ToolTabs tabs={textToolTabs} />
      <AdRailLayout>
        <ToolHero
          title="URL Encoder / Decoder"
          tagline="Percent-encode a URL component for safe use in a query string, or decode one back to readable text — entirely in your browser."
        />

        <section className="mx-auto max-w-6xl px-4 py-8">
          <Tablist
            label="Direction"
            options={[
              { key: "encode" as const, label: "Encode" },
              { key: "decode" as const, label: "Decode" },
            ]}
            value={direction}
            onChange={setDirection}
          />

          <HowToUse
            steps={[
              "Choose Encode or Decode.",
              "Paste your input on the left.",
              "Read the result on the right and copy it.",
            ]}
          />

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <div className="card-surface flex min-h-[20rem] flex-col p-3">
              <p className="px-1 pb-2 text-xs font-medium text-muted-foreground">Input</p>
              <Textarea
                value={input}
                onChange={(e) => updateInput(e.target.value)}
                spellCheck={false}
                placeholder="Type or paste text…"
                className="min-h-[16rem] flex-1 resize-none min-[480px]:resize-y border-0 bg-transparent font-mono text-sm focus-visible:ring-0"
              />
              <div className="px-1 pt-2">
                <Button variant="ghost" size="sm" onClick={() => updateInput("")}>
                  Clear
                </Button>
              </div>
            </div>

            <div className="card-surface min-h-[20rem] p-3">
              <div className="flex justify-end pb-2">
                <CopyButton value={transformed.value} />
              </div>
              {transformed.error ? (
                <p
                  role="status"
                  aria-live="polite"
                  className="rounded-md border border-destructive px-3 py-2 font-mono text-xs text-destructive"
                >
                  {transformed.error}
                </p>
              ) : (
                <pre className="min-h-[13rem] overflow-auto rounded-md bg-background p-3 font-mono text-sm whitespace-pre-wrap break-words">
                  <code>
                    {transformed.value ? (
                      transformed.value
                    ) : (
                      <span className="text-muted-foreground">
                        The {direction === "encode" ? "encoded" : "decoded"} URL component will
                        appear here.
                      </span>
                    )}
                  </code>
                </pre>
              )}
            </div>
          </div>
        </section>

        <AdBanner wide />

        <ContentSection title="What is URL encoding?">
          <p>
            Percent-encoding (also called URL encoding) replaces characters that aren&apos;t safe
            inside a URL — spaces, ampersands, slashes, and anything outside the ASCII range — with
            a <code>%</code> followed by their hex byte value, so the result survives being placed
            inside a query string, path segment, or form submission without being misread as
            structural syntax.
          </p>
        </ContentSection>

        <ContentSection title="Why use this tool">
          <p>
            Everything happens in your browser — nothing you paste here is sent anywhere. Encoding
            uses the browser&apos;s own UTF-8-aware APIs, so emoji and non-Latin scripts round-trip
            correctly rather than producing mojibake.
          </p>
          <p>
            This is a fast way to check exactly what a query parameter value will look like on the
            wire, or to decode a URL pulled from a log line or browser address bar back into
            something readable.
          </p>
        </ContentSection>

        <ContentSection title="URL encoding gotchas">
          <h3 className="text-base font-semibold text-foreground">
            encodeURIComponent vs. encodeURI
          </h3>
          <p>
            <code>encodeURIComponent</code> and the older <code>encodeURI</code> disagree on which
            characters they touch — <code>encodeURIComponent</code> escapes <code>&amp;</code>,{" "}
            <code>=</code> and <code>?</code> because it assumes you&apos;re encoding a single value
            that will be placed inside a query string, while <code>encodeURI</code> leaves those
            alone because it assumes you&apos;re encoding a whole URL that already contains them
            structurally. This tool encodes a component (like <code>encodeURIComponent</code>) — the
            right choice for a query-string value, not for an entire URL.
          </p>
          <h3 className="text-base font-semibold text-foreground">Decode treats + as a space</h3>
          <p>
            Decode here converts a literal <code>+</code> into a space before percent-decoding,
            matching how browsers and servers read <code>application/x-www-form-urlencoded</code>{" "}
            query strings and form bodies. That&apos;s usually what you want when decoding a query
            string, but if the text you&apos;re decoding genuinely contains a literal plus sign (a
            phone number, a math expression) rather than an encoded space, it will come out wrong —
            percent-encode a literal <code>+</code> as <code>%2B</code> at the source to avoid the
            ambiguity.
          </p>
        </ContentSection>

        <RelatedTools
          exclude="/url-encoder-decoder"
          related={["/base64-encode-decode", "/case-converter", "/find-replace"]}
        />

        <AdBanner />

        <FaqSection
          title="URL encoder / decoder FAQ"
          items={[
            {
              q: "Is my text sent anywhere?",
              a: "No. Encoding and decoding both run locally in your browser.",
            },
            {
              q: "What is the difference between encoding a component and a whole URL?",
              a: "This tool percent-encodes a component, meaning characters like / and ? are escaped. That is what you want for a query-string value, not for an entire URL, which already relies on those characters structurally.",
            },
            {
              q: "Does it handle emoji and accents?",
              a: "Yes. Encoding uses the browser's UTF-8-aware encodeURIComponent, so non-ASCII characters round-trip correctly.",
            },
            {
              q: "Why did my decoded text turn a + into a space?",
              a: "Decode treats + as an encoded space, matching how form and query-string data is conventionally encoded. If your original text has a literal plus sign, it needs to have been percent-encoded as %2B at the source.",
            },
          ]}
        />

        <AdBanner />
      </AdRailLayout>
    </>
  );
}
