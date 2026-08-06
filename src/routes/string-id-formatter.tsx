import { createFileRoute, notFound } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { FEATURES } from "@/lib/feature-flags";
import { AlignLeft, RefreshCw, Type } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { CopyButton } from "@/components/tools/CopyButton";
import { ContentSection, FaqSection, RelatedTools, ToolHero } from "@/components/tools/ToolPage";
import { ToolTabs } from "@/components/tools/ToolTabs";
import {
  base64Decode,
  base64Encode,
  caseConverters,
  caseLabels,
  urlDecode,
  urlEncode,
  uuidV4,
  type CaseKey,
} from "@/lib/string-tools";
import { AdBanner, AdRailLayout } from "@/components/ads/AdSlot";

export const Route = createFileRoute("/string-id-formatter")({
  beforeLoad: () => {
    if (!FEATURES.stringIdFormatter) throw notFound();
  },
  head: ({ match }) => ({
    meta: [
      { title: "String & ID Formatter — Case, Base64, URL, UUID — a2zutil.dev" },
      {
        name: "description",
        content:
          "Convert between camelCase, snake_case, kebab-case and PascalCase, encode or decode Base64 and URLs, and generate UUID v4 identifiers — all in your browser.",
      },
      { property: "og:title", content: "String & ID Formatter — a2zutil.dev" },
      {
        property: "og:description",
        content:
          "Case conversion, Base64, URL encoding and UUID v4 generation in one free, private tool.",
      },
      { property: "og:url", content: "/string-id-formatter" },
      { property: "og:type", content: "article" },
    ],
    links: [{ rel: "canonical", href: `${match.context.origin}/string-id-formatter` }],
  }),
  component: StringIdPage,
});

const textifyTabs = [
  {
    to: "/string-id-formatter" as const,
    label: "String & ID",
    icon: Type,
    enabled: FEATURES.stringIdFormatter,
  },
  {
    to: "/text-transform" as const,
    label: "Text Transform",
    icon: AlignLeft,
    enabled: FEATURES.textTransform,
  },
].filter((t) => t.enabled);

type Mode = "case" | "base64" | "url" | "uuid";

const modes: { key: Mode; label: string }[] = [
  { key: "case", label: "Case convert" },
  { key: "base64", label: "Base64" },
  { key: "url", label: "URL encode" },
  { key: "uuid", label: "UUID v4" },
];

function StringIdPage() {
  const [mode, setMode] = useState<Mode>("case");
  const [input, setInput] = useState("hello a2zutil.dev world");
  const [direction, setDirection] = useState<"encode" | "decode">("encode");
  const [uuids, setUuids] = useState<string[]>([]);
  const [uuidCount, setUuidCount] = useState(1);

  const caseResults = useMemo(
    () =>
      (Object.keys(caseConverters) as CaseKey[]).map((key) => ({
        key,
        label: caseLabels[key],
        value: input ? caseConverters[key](input) : "",
      })),
    [input],
  );

  const transformed = useMemo(() => {
    if (!input) return { value: "", error: "" };
    try {
      if (mode === "base64")
        return {
          value: direction === "encode" ? base64Encode(input) : base64Decode(input),
          error: "",
        };
      if (mode === "url")
        return { value: direction === "encode" ? urlEncode(input) : urlDecode(input), error: "" };
      return { value: "", error: "" };
    } catch {
      return { value: "", error: `Could not ${direction} that input — check it is valid.` };
    }
  }, [input, mode, direction]);

  return (
    <>
      <ToolTabs tabs={textifyTabs} />
      <AdRailLayout>
        <ToolHero
          title="String & ID Formatter"
          tagline="One tool for the string chores: convert identifier casing, encode and decode Base64 and URL components, and generate UUID v4 values."
        />

        <section className="mx-auto max-w-6xl px-4 py-8">
          <div className="flex flex-wrap gap-2">
            {modes.map((m) => (
              <Button
                key={m.key}
                variant={mode === m.key ? "default" : "secondary"}
                onClick={() => setMode(m.key)}
              >
                {m.label}
              </Button>
            ))}
          </div>

          {mode === "uuid" ? (
            <div className="card-surface mt-4 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <Button onClick={() => setUuids(Array.from({ length: uuidCount }, () => uuidV4()))}>
                  <RefreshCw /> Generate
                </Button>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <label htmlFor="count">How many</label>
                  <select
                    id="count"
                    value={uuidCount}
                    onChange={(e) => setUuidCount(Number(e.target.value))}
                    className="h-8 rounded-md border border-input bg-surface px-2 text-sm text-foreground"
                  >
                    {[1, 5, 10, 25].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
                <CopyButton value={uuids.join("\n")} label="Copy all" />
                <Button variant="ghost" onClick={() => setUuids([])}>
                  Clear
                </Button>
              </div>
              <div className="mt-4 space-y-2">
                {uuids.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Press Generate to create cryptographically random UUID v4 identifiers.
                  </p>
                ) : (
                  uuids.map((u) => (
                    <div
                      key={u}
                      className="flex items-center justify-between gap-3 rounded-md bg-background px-3 py-2"
                    >
                      <code className="min-w-0 truncate font-mono text-sm">{u}</code>
                      <CopyButton value={u} label="" />
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : (
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              <div className="card-surface flex min-h-[20rem] flex-col p-3">
                <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-2">
                  <p className="text-xs font-medium text-muted-foreground">Input</p>
                  {mode !== "case" ? (
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant={direction === "encode" ? "default" : "secondary"}
                        onClick={() => setDirection("encode")}
                      >
                        Encode
                      </Button>
                      <Button
                        size="sm"
                        variant={direction === "decode" ? "default" : "secondary"}
                        onClick={() => setDirection("decode")}
                      >
                        Decode
                      </Button>
                    </div>
                  ) : null}
                </div>
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  spellCheck={false}
                  placeholder="Type or paste text…"
                  className="min-h-[16rem] flex-1 resize-y border-0 bg-transparent font-mono text-sm focus-visible:ring-0"
                />
                <div className="px-1 pt-2">
                  <Button variant="ghost" size="sm" onClick={() => setInput("")}>
                    Clear
                  </Button>
                </div>
              </div>

              <div className="card-surface min-h-[20rem] p-3">
                <p className="px-1 pb-2 text-xs font-medium text-muted-foreground">Output</p>
                {mode === "case" ? (
                  <div className="space-y-2">
                    {caseResults.map((r) => (
                      <div
                        key={r.key}
                        className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-md bg-background px-3 py-2"
                      >
                        <div className="min-w-0">
                          <p className="font-mono text-[11px] text-muted-foreground">{r.label}</p>
                          <p className="truncate font-mono text-sm">{r.value || "—"}</p>
                        </div>
                        <CopyButton value={r.value} label="" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div>
                    <div className="flex justify-end pb-2">
                      <CopyButton value={transformed.value} />
                    </div>
                    {transformed.error ? (
                      <p className="rounded-md border border-destructive px-3 py-2 font-mono text-xs text-destructive">
                        {transformed.error}
                      </p>
                    ) : (
                      <pre className="min-h-[13rem] overflow-auto rounded-md bg-background p-3 font-mono text-sm whitespace-pre-wrap break-words">
                        <code>{transformed.value}</code>
                      </pre>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </section>

        <AdBanner wide />

        <ContentSection title="What is string and ID formatting?">
          <p>
            Every codebase carries naming conventions: JavaScript variables in camelCase, database
            columns in snake_case, CSS classes and URL slugs in kebab-case, React components in
            PascalCase, environment variables in CONSTANT_CASE. Moving a field between layers means
            rewriting the same word in a different shape, over and over.
          </p>
          <p>
            Encoding is the neighbouring chore. Base64 turns arbitrary text or binary data into an
            ASCII-safe string for headers, data URIs and tokens. Percent-encoding does the same job
            for URL components so that spaces, ampersands and slashes survive being placed in a
            query string. Both are reversible, and both are easy to get subtly wrong by hand.
          </p>
          <p>
            UUID v4 generation rounds it out: a 122-bit random identifier you can drop into a test
            fixture, a seed script, or a message key without coordinating with anything else.
          </p>
        </ContentSection>

        <ContentSection title="Why use this tool">
          <p>
            Everything happens in your browser. Base64 payloads and identifiers frequently contain
            credentials or personal data, so a converter that posts your input to a backend is a bad
            habit. This one has no backend to post to.
          </p>
          <p>
            Case conversion shows every variant at once instead of making you pick a target first,
            so you can copy whichever one you actually needed — useful when you're not sure yet
            whether the target system wants <code>userId</code> or <code>userID</code> for an
            acronym, and would rather see both than guess.
          </p>
          <p>
            Encoding uses the browser&apos;s own UTF-8-aware APIs, which means emoji and non-Latin
            scripts round-trip correctly rather than producing mojibake — a common failure with
            hand-rolled or older Base64 utilities that assume Latin-1 input.
          </p>
          <p>
            UUIDs come from the platform&apos;s cryptographic random source, not{" "}
            <code>Math.random</code>, which matters if the identifier will ever be used as anything
            more sensitive than a display label — <code>Math.random</code>-derived IDs are
            predictable enough to be guessed, which a CSPRNG-backed UUID v4 is specifically designed
            not to be.
          </p>
        </ContentSection>

        <ContentSection title="Base64 and URL encoding gotchas">
          <p>
            There are two Base64 alphabets in common use, and mixing them up is the most common
            decode failure: standard Base64 uses <code>+</code> and <code>/</code>, while the
            URL-safe variant replaces those with <code>-</code> and <code>_</code> so the string
            survives being placed directly in a URL without further encoding. A string generated as
            URL-safe Base64 will fail to decode against a standard-Base64 decoder, and vice versa —
            if a decode is failing on an otherwise-correct-looking string, checking which variant
            produced it is the first thing to try.
          </p>
          <p>
            Padding is the other frequent culprit: standard Base64 pads its output with trailing{" "}
            <code>=</code> characters to a multiple of 4, and some systems (JWTs, some URL-safe
            contexts) strip that padding before transmitting it. A decoder that insists on padding
            will reject an otherwise-valid unpadded string, which looks like corruption but is
            really just a missing <code>=</code> or two.
          </p>
          <p>
            For URL encoding, <code>encodeURIComponent</code> and the older <code>encodeURI</code>{" "}
            disagree on which characters they touch — <code>encodeURIComponent</code> escapes{" "}
            <code>&amp;</code>, <code>=</code> and <code>?</code> because it assumes you&apos;re
            encoding a single value that will be placed inside a query string, while{" "}
            <code>encodeURI</code> leaves those alone because it assumes you&apos;re encoding a
            whole URL that already contains them structurally. Encoding a query parameter value with
            the wrong one either double-encodes it or leaves characters that break the query string.
          </p>
        </ContentSection>

        <AdBanner />

        <ContentSection title="How to use it">
          <ol className="list-decimal space-y-2 pl-5">
            <li>Choose a mode: Case convert, Base64, URL encode, or UUID v4.</li>
            <li>For text modes, paste your input on the left.</li>
            <li>For Base64 and URL, toggle between Encode and Decode.</li>
            <li>Read the results on the right — case conversion shows every variant at once.</li>
            <li>For UUIDs, choose how many you need and press Generate.</li>
            <li>Press the copy button beside any result to put it on your clipboard.</li>
          </ol>
        </ContentSection>

        <RelatedTools exclude="/string-id-formatter" />

        <AdBanner />

        <FaqSection
          title="String & ID formatter FAQ"
          items={[
            {
              q: "Is my text sent anywhere?",
              a: "No. Case conversion, encoding, decoding and UUID generation all run locally in your browser.",
            },
            {
              q: "Which case styles are supported?",
              a: "camelCase, PascalCase, snake_case, CONSTANT_CASE, kebab-case, Title Case, UPPERCASE and lowercase — all shown simultaneously.",
            },
            {
              q: "Does Base64 handle emoji and accents?",
              a: "Yes. Text is encoded as UTF-8 before Base64, so non-ASCII characters round-trip correctly.",
            },
            {
              q: "Why does my Base64 decode fail?",
              a: "Usually the string is truncated, has been URL-safe encoded with - and _ characters, or is missing padding. Check you copied the whole value.",
            },
            {
              q: "What is the difference between URL encoding a component and a whole URL?",
              a: "This tool percent-encodes a component, meaning characters like / and ? are escaped. That is what you want for a query-string value, not for an entire URL.",
            },
            {
              q: "Are the UUIDs safe to use as identifiers?",
              a: "Yes. They are version 4 UUIDs generated from your browser's cryptographic random number generator, so collisions are practically impossible.",
            },
            {
              q: "Can I generate several UUIDs at once?",
              a: "Yes — pick 1, 5, 10 or 25 and copy them individually or all at once.",
            },
            {
              q: "Does case conversion handle acronyms?",
              a: "Reasonably well: sequences like HTTPResponse split into HTTP and Response before conversion, though unusual acronym styles may need a manual touch-up.",
            },
          ]}
        />

        <AdBanner />
      </AdRailLayout>
    </>
  );
}
