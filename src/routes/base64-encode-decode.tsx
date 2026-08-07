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
import { base64Decode, base64Encode } from "@/lib/string-tools";
import { STRING_TOOLS_SHARED_INPUT_KEY } from "@/lib/string-tools-shared-input";
import { AdBanner, AdRailLayout } from "@/components/ads/AdSlot";

type Direction = "encode" | "decode";

export const Route = createFileRoute("/base64-encode-decode")({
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
      { title: "Free Online Base64 Encoder & Decoder — a2zutil.dev" },
      {
        name: "description",
        content:
          "Encode text to Base64 or decode a Base64 string back to text, with an optional URL-safe alphabet, entirely in your browser.",
      },
      { property: "og:title", content: "Base64 Encoder / Decoder — a2zutil.dev" },
      {
        property: "og:description",
        content: "Base64 encode and decode, including the URL-safe alphabet, free and private.",
      },
      { property: "og:url", content: `${match.context.origin}/base64-encode-decode` },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: `${match.context.origin}/base64-encode-decode` }],
  }),
  component: Base64Page,
});

function Base64Page() {
  const { dir: dirParam } = Route.useSearch();
  const navigate = Route.useNavigate();
  const direction = dirParam ?? "encode";
  const setDirection = (next: Direction) =>
    navigate({ search: (prev) => ({ ...prev, dir: next }) });

  const [input, setInput] = useState("hello a2zutil.dev world");
  const [urlSafe, setUrlSafe] = useState(false);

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
      return {
        value: direction === "encode" ? base64Encode(input, urlSafe) : base64Decode(input),
        error: "",
      };
    } catch {
      return { value: "", error: `Could not ${direction} that input — check it is valid.` };
    }
  }, [input, direction, urlSafe]);

  return (
    <>
      <ToolTabs tabs={textToolTabs} />
      <AdRailLayout>
        <ToolHero
          title="Base64 Encoder / Decoder"
          tagline="Encode text to Base64 or decode a Base64 string back to text — with an optional URL-safe alphabet — entirely in your browser."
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

          {direction === "encode" ? (
            <div className="mt-3 flex items-center gap-2">
              <Button
                size="sm"
                variant={urlSafe ? "default" : "secondary"}
                aria-pressed={urlSafe}
                onClick={() => setUrlSafe((v) => !v)}
                title="Use - and _ instead of + and /, and drop padding"
              >
                URL-safe alphabet
              </Button>
              <p className="text-xs text-muted-foreground">
                Off uses standard Base64 (+ / with = padding); on produces the URL-safe variant used
                by JWTs and URL path segments.
              </p>
            </div>
          ) : null}

          <HowToUse
            steps={[
              "Choose Encode or Decode.",
              "For Encode, optionally turn on the URL-safe alphabet.",
              "Paste your input on the left.",
              "Read the result on the right and copy it — decode accepts standard or URL-safe input either way.",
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
                        The {direction === "encode" ? "encoded" : "decoded"} Base64 result will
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

        <ContentSection title="What is Base64?">
          <p>
            Base64 turns arbitrary text or binary data into an ASCII-safe string, using an alphabet
            of 64 characters (A-Z, a-z, 0-9, plus two more) that survives being pasted into places
            that don&apos;t handle raw binary or every Unicode character cleanly — HTTP headers,
            data URIs, authentication tokens, and config files. It is fully reversible: decoding
            produces exactly the original bytes back.
          </p>
        </ContentSection>

        <ContentSection title="Why use this tool">
          <p>
            Everything happens in your browser. Base64 payloads frequently contain credentials or
            personal data — an API key, a JWT, a basic-auth header — so a converter that posts your
            input to a backend is a bad habit. This one has no backend to post to.
          </p>
          <p>
            Encoding uses the browser&apos;s own UTF-8-aware APIs, which means emoji and non-Latin
            scripts round-trip correctly rather than producing mojibake — a common failure with
            hand-rolled or older Base64 utilities that assume Latin-1 input.
          </p>
          <p>
            Decoding here is deliberately lenient: it accepts standard and URL-safe Base64
            interchangeably and re-pads truncated input automatically, so you don&apos;t need to
            know which variant produced a string before pasting it in.
          </p>
        </ContentSection>

        <ContentSection title="Base64 encoding gotchas">
          <h3 className="text-base font-semibold text-foreground">
            Standard vs. URL-safe Base64 alphabets
          </h3>
          <p>
            There are two Base64 alphabets in common use, and mixing them up is the most common
            decode failure elsewhere: standard Base64 uses <code>+</code> and <code>/</code>, while
            the URL-safe variant replaces those with <code>-</code> and <code>_</code> so the string
            survives being placed directly in a URL without further encoding. The URL-safe toggle
            above switches the encoder between the two; decode on this page accepts either
            automatically, so you don&apos;t need to match it manually.
          </p>
          <h3 className="text-base font-semibold text-foreground">
            Missing padding breaks decoding — elsewhere
          </h3>
          <p>
            Standard Base64 pads its output with trailing <code>=</code> characters to a multiple of
            4, and some systems (JWTs, some URL-safe contexts) strip that padding before
            transmitting it. A decoder that insists on padding will reject an otherwise-valid
            unpadded string, which looks like corruption but is really just a missing <code>=</code>{" "}
            or two — this page&apos;s decoder re-pads automatically, but a stricter decoder
            elsewhere may not.
          </p>
        </ContentSection>

        <RelatedTools
          exclude="/base64-encode-decode"
          related={["/url-encoder-decoder", "/case-converter", "/find-replace"]}
        />

        <AdBanner />

        <FaqSection
          title="Base64 encoder / decoder FAQ"
          items={[
            {
              q: "Is my text sent anywhere?",
              a: "No. Encoding and decoding both run locally in your browser.",
            },
            {
              q: "Does it handle emoji and accents?",
              a: "Yes. Text is encoded as UTF-8 before Base64, so non-ASCII characters round-trip correctly.",
            },
            {
              q: "Why does my Base64 decode fail?",
              a: "Usually the string is truncated or has extra characters pasted in. This page's decoder accepts both standard and URL-safe alphabets and re-pads automatically, so alphabet mismatches and missing padding are not the cause here.",
            },
            {
              q: "What does the URL-safe toggle do?",
              a: "When encoding, it swaps + and / for - and _ and drops the trailing = padding — the format used by JWTs and many URL path segments. It has no effect on decoding, which accepts both forms either way.",
            },
            {
              q: "Do I need to know which alphabet a string was encoded with before decoding it?",
              a: "No — decode on this page normalizes both standard and URL-safe input automatically.",
            },
          ]}
        />

        <AdBanner />
      </AdRailLayout>
    </>
  );
}
