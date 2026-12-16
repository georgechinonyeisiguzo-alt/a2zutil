import { createFileRoute, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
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
import { textToolTabs } from "@/lib/text-tool-tabs";
import { caseConverters, caseLabels, type CaseKey } from "@/lib/string-tools";
import { STRING_TOOLS_SHARED_INPUT_KEY } from "@/lib/string-tools-shared-input";
import { AdBanner, AdRailLayout } from "@/components/ads/AdSlot";

export const Route = createFileRoute("/case-converter")({
  beforeLoad: () => {
    if (!FEATURES.stringIdFormatter) throw notFound();
  },
  head: ({ match }) => ({
    meta: [
      { title: "Free Online Case Converter — camelCase, snake_case & More — a2zutil.dev" },
      {
        name: "description",
        content:
          "Convert text into camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE, Title Case, UPPERCASE and lowercase — every variant shown at once, entirely in your browser.",
      },
      { property: "og:title", content: "Case Converter — a2zutil.dev" },
      {
        property: "og:description",
        content:
          "Convert identifier casing between camelCase, snake_case, kebab-case, PascalCase and more, all shown at once.",
      },
      { property: "og:url", content: `${match.context.origin}/case-converter` },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: `${match.context.origin}/case-converter` }],
  }),
  component: CaseConverterPage,
});

function CaseConverterPage() {
  const [input, setInput] = useState("hello a2zutil.dev world");

  useEffect(() => {
    const carried = window.sessionStorage.getItem(STRING_TOOLS_SHARED_INPUT_KEY);
    if (carried) setInput(carried);
  }, []);

  const updateInput = (value: string) => {
    setInput(value);
    window.sessionStorage.setItem(STRING_TOOLS_SHARED_INPUT_KEY, value);
  };

  const caseResults = (Object.keys(caseConverters) as CaseKey[]).map((key) => ({
    key,
    label: caseLabels[key],
    value: input ? caseConverters[key](input) : "",
  }));

  return (
    <>
      <ToolTabs tabs={textToolTabs} />
      <AdRailLayout>
        <ToolHero
          title="Case Converter"
          tagline="Convert text into camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE, Title Case, UPPERCASE and lowercase — every variant shown at once."
        />

        <section className="mx-auto max-w-6xl px-4 py-8">
          <HowToUse
            steps={[
              "Paste or type an identifier or phrase into the input panel.",
              "Every case variant updates live on the right.",
              "Press the copy button beside the variant you need.",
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
              <p className="px-1 pb-2 text-xs font-medium text-muted-foreground">Output</p>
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
            </div>
          </div>
        </section>

        <AdBanner wide />

        <ContentSection title="What is case conversion?">
          <p>
            Every codebase carries its own naming conventions: JavaScript variables in camelCase,
            database columns in snake_case, CSS classes and URL slugs in kebab-case, React
            components in PascalCase, environment variables in CONSTANT_CASE. Moving a single field
            between layers — a database column becoming a JSON key becoming a frontend prop — means
            rewriting the same word in a different shape, over and over.
          </p>
          <p>
            Case conversion automates that rewrite: it splits the input into words (however they
            were originally separated — spaces, hyphens, underscores, or capital letters) and
            rejoins them in whichever convention you need.
          </p>
        </ContentSection>

        <ContentSection title="Why use this tool">
          <p>
            This tool shows every variant at once instead of making you pick a target first, so you
            can copy whichever one you actually needed — useful when you&apos;re not sure yet
            whether the target system wants <code>userId</code> or <code>userID</code> for an
            acronym, and would rather see both than guess.
          </p>
          <p>
            Everything runs in your browser. Identifiers and field names occasionally carry internal
            naming that shouldn&apos;t leave your machine, so a converter that posts your input to a
            backend is a bad habit — this one has no backend to post to.
          </p>
        </ContentSection>

        <ContentSection title="Case conversion gotchas">
          <h3 className="text-base font-semibold text-foreground">Acronyms split heuristically</h3>
          <p>
            Consecutive capital letters are treated as one acronym unit, split from the capitalized
            word that follows it — so <code>parseXMLDocument</code> becomes <code>parse</code> /{" "}
            <code>XML</code> / <code>Document</code>, and <code>userID</code> becomes{" "}
            <code>user</code> / <code>ID</code>. It handles the common cases well, but an unusual
            acronym boundary (an acronym immediately followed by another acronym, for instance) may
            need a manual touch-up after conversion.
          </p>
          <h3 className="text-base font-semibold text-foreground">
            Digits stay attached to their word
          </h3>
          <p>
            A digit adjacent to letters is treated as part of that word rather than a separate token
            — <code>item2Name</code> splits into <code>item2</code> / <code>Name</code>, not{" "}
            <code>item</code> / <code>2</code> / <code>Name</code>. A digit surrounded by existing
            separators, like <code>item-2-name</code>, does become its own word.
          </p>
          <h3 className="text-base font-semibold text-foreground">
            Already-separated text works the same way
          </h3>
          <p>
            Spaces, hyphens and underscores are all treated as existing word boundaries, so{" "}
            <code>user-id</code>, <code>user_id</code> and <code>user id</code> all convert
            identically to whichever case you pick — you don&apos;t need to normalize the input
            first.
          </p>
        </ContentSection>

        <RelatedTools
          exclude="/case-converter"
          related={["/base64-encode-decode", "/text-transform", "/find-replace"]}
        />

        <AdBanner />

        <FaqSection
          title="Case converter FAQ"
          items={[
            {
              q: "Is my text sent anywhere?",
              a: "No. Case conversion runs entirely locally in your browser.",
            },
            {
              q: "Which case styles are supported?",
              a: "camelCase, PascalCase, snake_case, CONSTANT_CASE, kebab-case, Title Case, UPPERCASE and lowercase — all shown simultaneously.",
            },
            {
              q: "Does it handle acronyms?",
              a: "Reasonably well: consecutive capital letters are treated as one acronym unit, split from the next capitalized word — e.g. parseXMLDocument becomes parse / XML / Document — though unusual acronym-adjacent-to-acronym cases may need a manual touch-up.",
            },
            {
              q: "What happens to numbers?",
              a: "A digit next to letters stays attached to that word (item2 stays item2 rather than splitting into item / 2), but a digit already surrounded by separators becomes its own word.",
            },
            {
              q: 'Does it work on text that\'s already separated, like "user id"?',
              a: "Yes — spaces, hyphens and underscores are all treated as existing word boundaries, so it converts the same as userId would.",
            },
          ]}
        />

        <AdBanner />
      </AdRailLayout>
    </>
  );
}
