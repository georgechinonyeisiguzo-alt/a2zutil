import { createFileRoute, notFound } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { FEATURES } from "@/lib/feature-flags";
import { AlignLeft, Type } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CopyButton } from "@/components/tools/CopyButton";
import { ContentSection, FaqSection, RelatedTools, ToolHero } from "@/components/tools/ToolPage";
import { ToolTabs } from "@/components/tools/ToolTabs";
import {
  applyLineOptions,
  joinAsList,
  splitDelimited,
  splitLines,
  type LineOptions,
  type SortOrder,
} from "@/lib/text-transform";
import { AdBanner, AdRailLayout } from "@/components/ads/AdSlot";

export const Route = createFileRoute("/text-transform")({
  beforeLoad: () => {
    if (!FEATURES.textTransform) throw notFound();
  },
  head: ({ match }) => ({
    meta: [
      { title: "Text Transform — Lines to List Converter — a2zutil.dev" },
      {
        name: "description",
        content:
          "Turn a list of lines into a comma-separated (or custom-delimited) string and back. Trim, dedupe, sort and quote-wrap in your browser.",
      },
      { property: "og:title", content: "Text Transform — a2zutil.dev" },
      {
        property: "og:description",
        content:
          "Convert lines to a delimited list and back, with trim, dedupe, sort and quoting options.",
      },
      { property: "og:url", content: "/text-transform" },
      { property: "og:type", content: "article" },
    ],
    links: [{ rel: "canonical", href: `${match.context.origin}/text-transform` }],
  }),
  component: TextTransformPage,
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

type Mode = "toList" | "toLines";

const modes: { key: Mode; label: string }[] = [
  { key: "toList", label: "Lines → List" },
  { key: "toLines", label: "List → Lines" },
];

const quoteOptions: { key: "" | '"' | "'"; label: string }[] = [
  { key: "", label: "None" },
  { key: '"', label: `"double"` },
  { key: "'", label: "'single'" },
];

const sortOptions: { key: SortOrder; label: string }[] = [
  { key: "none", label: "None" },
  { key: "asc", label: "A → Z" },
  { key: "desc", label: "Z → A" },
];

function TextTransformPage() {
  const [mode, setMode] = useState<Mode>("toList");
  const [input, setInput] = useState("apple\nbanana\napple\ncherry");
  const [separator, setSeparator] = useState(", ");
  const [quote, setQuote] = useState<"" | '"' | "'">("");
  const [prefix, setPrefix] = useState("");
  const [suffix, setSuffix] = useState("");
  const [lineOpts, setLineOpts] = useState<LineOptions>({
    trim: true,
    removeEmpty: true,
    dedupe: false,
    sort: "none",
  });

  const output = useMemo(() => {
    const rawLines = mode === "toList" ? splitLines(input) : splitDelimited(input, separator);
    const lines = applyLineOptions(rawLines, lineOpts);
    if (mode === "toList") return joinAsList(lines, { separator, quote, prefix, suffix });
    return lines.join("\n");
  }, [input, mode, separator, quote, prefix, suffix, lineOpts]);

  return (
    <>
      <ToolTabs tabs={textifyTabs} />
      <AdRailLayout>
        <ToolHero
          title="Text Transform"
          tagline="Turn a list of lines into a comma- or custom-delimited string and back, with trim, dedupe, sort and quoting along the way."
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

          <div className="card-surface mt-4 flex flex-col gap-4 p-4 lg:flex-row lg:flex-wrap lg:items-end">
            <div className="flex flex-col gap-1">
              <label htmlFor="separator" className="text-xs font-medium text-muted-foreground">
                Separator
              </label>
              <Input
                id="separator"
                value={separator}
                onChange={(e) => setSeparator(e.target.value)}
                className="w-28"
              />
            </div>

            {mode === "toList" ? (
              <>
                <div className="flex flex-col gap-1">
                  <p className="text-xs font-medium text-muted-foreground">Quote each item</p>
                  <div className="flex gap-1">
                    {quoteOptions.map((q) => (
                      <Button
                        key={q.key}
                        size="sm"
                        variant={quote === q.key ? "default" : "secondary"}
                        onClick={() => setQuote(q.key)}
                      >
                        {q.label}
                      </Button>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="prefix" className="text-xs font-medium text-muted-foreground">
                    Prefix
                  </label>
                  <Input
                    id="prefix"
                    value={prefix}
                    onChange={(e) => setPrefix(e.target.value)}
                    className="w-24"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="suffix" className="text-xs font-medium text-muted-foreground">
                    Suffix
                  </label>
                  <Input
                    id="suffix"
                    value={suffix}
                    onChange={(e) => setSuffix(e.target.value)}
                    className="w-24"
                  />
                </div>
              </>
            ) : null}

            <div className="flex flex-col gap-1">
              <p className="text-xs font-medium text-muted-foreground">Line cleanup</p>
              <div className="flex flex-wrap gap-1">
                <Button
                  size="sm"
                  variant={lineOpts.trim ? "default" : "secondary"}
                  onClick={() => setLineOpts((o) => ({ ...o, trim: !o.trim }))}
                >
                  Trim
                </Button>
                <Button
                  size="sm"
                  variant={lineOpts.removeEmpty ? "default" : "secondary"}
                  onClick={() => setLineOpts((o) => ({ ...o, removeEmpty: !o.removeEmpty }))}
                >
                  Remove empty
                </Button>
                <Button
                  size="sm"
                  variant={lineOpts.dedupe ? "default" : "secondary"}
                  onClick={() => setLineOpts((o) => ({ ...o, dedupe: !o.dedupe }))}
                >
                  Dedupe
                </Button>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <p className="text-xs font-medium text-muted-foreground">Sort</p>
              <div className="flex gap-1">
                {sortOptions.map((s) => (
                  <Button
                    key={s.key}
                    size="sm"
                    variant={lineOpts.sort === s.key ? "default" : "secondary"}
                    onClick={() => setLineOpts((o) => ({ ...o, sort: s.key }))}
                  >
                    {s.label}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <div className="card-surface flex min-h-[16rem] flex-col p-3">
              <p className="px-1 pb-2 text-xs font-medium text-muted-foreground">
                {mode === "toList" ? "Input (one item per line)" : "Input (delimited list)"}
              </p>
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                spellCheck={false}
                placeholder="Type or paste text…"
                className="min-h-[12rem] flex-1 resize-y border-0 bg-transparent font-mono text-sm focus-visible:ring-0"
              />
              <div className="px-1 pt-2">
                <Button variant="ghost" size="sm" onClick={() => setInput("")}>
                  Clear
                </Button>
              </div>
            </div>

            <div className="card-surface min-h-[16rem] p-3">
              <div className="flex justify-between pb-2">
                <p className="px-1 text-xs font-medium text-muted-foreground">
                  {mode === "toList" ? "Output (delimited list)" : "Output (one item per line)"}
                </p>
                <CopyButton value={output} />
              </div>
              <pre className="min-h-[12rem] overflow-auto rounded-md bg-background p-3 font-mono text-sm whitespace-pre-wrap break-words">
                <code>{output}</code>
              </pre>
            </div>
          </div>
        </section>

        <AdBanner wide />

        <ContentSection title="What is text transform?">
          <p>
            A recurring chore when moving data between tools: a spreadsheet column or a pasted list
            of names needs to become a SQL <code>IN (...)</code> clause, a comma-separated CLI
            argument, or a JSON array of strings — and later the reverse, turning a delimited blob
            back into one item per line for a spreadsheet paste.
          </p>
          <p>
            This tool handles both directions, plus the cleanup that usually comes with it: trimming
            stray whitespace, dropping blank lines, removing duplicates, and sorting — before
            joining with any separator, optional quoting, and an optional prefix or suffix per item.
          </p>
        </ContentSection>

        <ContentSection title="Why use this tool">
          <p>
            Doing this by hand in a text editor means several passes of find-and-replace and manual
            dedupe — trim trailing spaces, delete blank lines one at a time, eyeball the list for
            duplicates, then wrap each line in quotes before joining. This tool applies every option
            live as you type, so you can see the result update and copy it the moment it looks right
            — entirely in your browser, so a pasted list of internal usernames or account IDs never
            leaves the page.
          </p>
          <p>
            A few concrete shapes this covers: pasting a spreadsheet column of IDs and turning it
            into a SQL <code>IN (&apos;id1&apos;, &apos;id2&apos;, &apos;id3&apos;)</code> clause
            with single-quote wrapping and a comma separator; turning a list of feature flags into a
            JSON-style array with double quotes and a <code>[</code>/<code>]</code> prefix and
            suffix; or collapsing a multi-line list of file paths into a single space-separated
            string for a shell command that takes several arguments. The reverse direction is just
            as common — a comma-separated value pulled from a config file or an API response, split
            back into one item per line to paste into a spreadsheet or review one at a time.
          </p>
        </ContentSection>

        <ContentSection title="Dedupe and sort behavior">
          <p>
            Dedupe compares exact string equality after trimming (if trim is on), and it is
            case-sensitive — <code>Apple</code> and <code>apple</code> are treated as different
            items and both survive deduping. If a list is coming from inconsistent manual entry and
            needs case-insensitive deduping, lowercase everything first with a find-and-replace or
            another tool, then dedupe here.
          </p>
          <p>
            Sorting is locale-aware with numeric awareness, meaning it does a natural sort rather
            than a strict character-by-character one — <code>item2</code> sorts before{" "}
            <code>item10</code>, where a naive lexicographic sort would put <code>item10</code>{" "}
            first because the character <code>1</code> comes before <code>2</code>. This matters
            most for lists that mix words and numbers, like version strings or numbered test cases.
          </p>
        </ContentSection>

        <AdBanner />

        <ContentSection title="How to use it">
          <ol className="list-decimal space-y-2 pl-5">
            <li>
              Pick a direction: Lines → List to join, or List → Lines to split a delimited string.
            </li>
            <li>Set the separator — defaults to a comma and space.</li>
            <li>
              For Lines → List, optionally wrap each item in quotes and add a prefix or suffix.
            </li>
            <li>Toggle trim, remove-empty, dedupe and sort as needed.</li>
            <li>Copy the result from the output panel.</li>
          </ol>
        </ContentSection>

        <RelatedTools exclude="/text-transform" />

        <AdBanner />

        <FaqSection
          title="Text transform FAQ"
          items={[
            {
              q: "Is my text sent anywhere?",
              a: "No. All splitting, joining and cleanup happens locally in your browser.",
            },
            {
              q: "Can I build a SQL IN clause?",
              a: 'Yes — set the separator to ", ", quote to double quotes, and copy the result straight into IN (...).',
            },
            {
              q: "Can the separator be more than one character?",
              a: 'Yes, any string works, including things like " | " or a tab character.',
            },
            {
              q: "What does dedupe compare?",
              a: "Exact string equality after trimming (if trim is on) — case-sensitive.",
            },
            {
              q: "How is sorting done?",
              a: "Locale-aware alphabetical sorting with numeric awareness, so item2 sorts before item10.",
            },
          ]}
        />

        <AdBanner />
      </AdRailLayout>
    </>
  );
}
