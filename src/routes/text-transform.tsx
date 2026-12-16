import { createFileRoute, notFound } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { FEATURES } from "@/lib/feature-flags";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import {
  applyLineOptions,
  joinAsList,
  splitDelimited,
  splitLines,
  type LineOptions,
  type SortOrder,
} from "@/lib/text-transform";
import { AdBanner, AdRailLayout } from "@/components/ads/AdSlot";

type Mode = "toList" | "toLines";
const MODE_KEYS: Mode[] = ["toList", "toLines"];

export const Route = createFileRoute("/text-transform")({
  validateSearch: (search: Record<string, unknown>): { mode?: Mode | undefined } => ({
    mode:
      typeof search["mode"] === "string" && MODE_KEYS.includes(search["mode"] as Mode)
        ? (search["mode"] as Mode)
        : undefined,
  }),
  beforeLoad: () => {
    if (!FEATURES.textTransform) throw notFound();
  },
  head: ({ match }) => ({
    meta: [
      { title: "Free Online Lines to List Converter — Text Transform — a2zutil.dev" },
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
      { property: "og:url", content: `${match.context.origin}/text-transform` },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: `${match.context.origin}/text-transform` }],
  }),
  component: TextTransformPage,
});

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

const presets: {
  key: string;
  label: string;
  separator: string;
  quote: "" | '"' | "'";
  wrapPrefix: string;
  wrapSuffix: string;
}[] = [
  {
    key: "sql",
    label: "SQL IN clause",
    separator: ", ",
    quote: "'",
    wrapPrefix: "(",
    wrapSuffix: ")",
  },
  {
    key: "json",
    label: "JSON array",
    separator: ", ",
    quote: '"',
    wrapPrefix: "[",
    wrapSuffix: "]",
  },
  { key: "shell", label: "Shell args", separator: " ", quote: "", wrapPrefix: "", wrapSuffix: "" },
];

function TextTransformPage() {
  const { mode: modeParam } = Route.useSearch();
  const navigate = Route.useNavigate();
  const mode = modeParam ?? "toList";
  const setMode = (next: Mode) => navigate({ search: (prev) => ({ ...prev, mode: next }) });

  const [input, setInput] = useState("apple\nbanana\napple\ncherry");
  const [separator, setSeparator] = useState(", ");
  const [quote, setQuote] = useState<"" | '"' | "'">("");
  const [itemPrefix, setItemPrefix] = useState("");
  const [itemSuffix, setItemSuffix] = useState("");
  const [wrapPrefix, setWrapPrefix] = useState("");
  const [wrapSuffix, setWrapSuffix] = useState("");
  const [lineOpts, setLineOpts] = useState<LineOptions>({
    trim: true,
    removeEmpty: true,
    dedupe: false,
    sort: "none",
  });

  const output = useMemo(() => {
    const rawLines = mode === "toList" ? splitLines(input) : splitDelimited(input, separator);
    const lines = applyLineOptions(rawLines, lineOpts);
    if (mode === "toList")
      return joinAsList(lines, {
        separator,
        quote,
        itemPrefix,
        itemSuffix,
        wrapPrefix,
        wrapSuffix,
      });
    return lines.join("\n");
  }, [input, mode, separator, quote, itemPrefix, itemSuffix, wrapPrefix, wrapSuffix, lineOpts]);

  return (
    <>
      <ToolTabs tabs={textToolTabs} />
      <AdRailLayout>
        <ToolHero
          title="Text Transform"
          tagline="Turn a list of lines into a comma- or custom-delimited string and back, with trim, dedupe, sort and quoting along the way."
        />

        <section className="mx-auto max-w-6xl px-4 py-8">
          <Tablist label="Direction" options={modes} value={mode} onChange={setMode} />

          {mode === "toList" ? (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <p className="text-xs font-medium text-muted-foreground">Presets:</p>
              {presets.map((p) => (
                <Button
                  key={p.key}
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setSeparator(p.separator);
                    setQuote(p.quote);
                    setWrapPrefix(p.wrapPrefix);
                    setWrapSuffix(p.wrapSuffix);
                    setItemPrefix("");
                    setItemSuffix("");
                  }}
                >
                  {p.label}
                </Button>
              ))}
            </div>
          ) : null}

          <HowToUse
            steps={[
              "Pick a direction: Lines → List to join, or List → Lines to split a delimited string.",
              "Set the separator — defaults to a comma and space.",
              <>
                For Lines → List, optionally wrap each item in quotes, add a per-item prefix or
                suffix, and/or wrap the whole output (e.g. <code>[</code> / <code>]</code> for a
                JSON array).
              </>,
              "Toggle trim, remove-empty, dedupe and sort as needed.",
              "Copy the result from the output panel.",
            ]}
          />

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
              <p className="text-xs text-muted-foreground">
                Defaults to a comma and a space — the trailing space won&apos;t show visually.
              </p>
            </div>

            {mode === "toList" ? (
              <>
                <div className="flex flex-col gap-1">
                  <p className="text-xs font-medium text-muted-foreground">Quote each item</p>
                  <Tablist
                    label="Quote each item"
                    role="radiogroup"
                    size="sm"
                    options={quoteOptions}
                    value={quote}
                    onChange={setQuote}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="itemPrefix" className="text-xs font-medium text-muted-foreground">
                    Prefix each item
                  </label>
                  <Input
                    id="itemPrefix"
                    value={itemPrefix}
                    onChange={(e) => setItemPrefix(e.target.value)}
                    placeholder="e.g. -"
                    className="w-24"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="itemSuffix" className="text-xs font-medium text-muted-foreground">
                    Suffix each item
                  </label>
                  <Input
                    id="itemSuffix"
                    value={itemSuffix}
                    onChange={(e) => setItemSuffix(e.target.value)}
                    placeholder="e.g. ;"
                    className="w-24"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="wrapPrefix" className="text-xs font-medium text-muted-foreground">
                    Wrap whole output — start
                  </label>
                  <Input
                    id="wrapPrefix"
                    value={wrapPrefix}
                    onChange={(e) => setWrapPrefix(e.target.value)}
                    placeholder="e.g. ["
                    className="w-24"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="wrapSuffix" className="text-xs font-medium text-muted-foreground">
                    Wrap whole output — end
                  </label>
                  <Input
                    id="wrapSuffix"
                    value={wrapSuffix}
                    onChange={(e) => setWrapSuffix(e.target.value)}
                    placeholder="e.g. ]"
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
                  aria-pressed={lineOpts.trim}
                  onClick={() => setLineOpts((o) => ({ ...o, trim: !o.trim }))}
                >
                  Trim
                </Button>
                <Button
                  size="sm"
                  variant={lineOpts.removeEmpty ? "default" : "secondary"}
                  aria-pressed={lineOpts.removeEmpty}
                  onClick={() => setLineOpts((o) => ({ ...o, removeEmpty: !o.removeEmpty }))}
                >
                  Remove empty
                </Button>
                <Button
                  size="sm"
                  variant={lineOpts.dedupe ? "default" : "secondary"}
                  aria-pressed={lineOpts.dedupe}
                  onClick={() => setLineOpts((o) => ({ ...o, dedupe: !o.dedupe }))}
                >
                  Dedupe
                </Button>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <p className="text-xs font-medium text-muted-foreground">Sort</p>
              <Tablist
                label="Sort"
                role="radiogroup"
                size="sm"
                options={sortOptions}
                value={lineOpts.sort}
                onChange={(sort) => setLineOpts((o) => ({ ...o, sort }))}
              />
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
                className="min-h-[12rem] flex-1 resize-none min-[480px]:resize-y border-0 bg-transparent font-mono text-sm focus-visible:ring-0"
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
                <code>
                  {output ? (
                    output
                  ) : (
                    <span className="text-muted-foreground">
                      {mode === "toList"
                        ? "The joined list will appear here."
                        : "The split-out lines will appear here."}
                    </span>
                  )}
                </code>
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
            joining with any separator, optional quoting, an optional prefix or suffix per item, and
            an optional wrapper around the whole joined output.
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
            JSON-style array by quoting each item with double quotes and setting <code>[</code> /{" "}
            <code>]</code> as the whole-output wrapper; or collapsing a multi-line list of file
            paths into a single space-separated string for a shell command that takes several
            arguments. The reverse direction is just as common — a comma-separated value pulled from
            a config file or an API response, split back into one item per line to paste into a
            spreadsheet or review one at a time.
          </p>
        </ContentSection>

        <ContentSection title="Dedupe and sort behavior">
          <h3 className="text-base font-semibold text-foreground">Dedupe is case-sensitive</h3>
          <p>
            Dedupe compares exact string equality after trimming (if trim is on), and it is
            case-sensitive — <code>Apple</code> and <code>apple</code> are treated as different
            items and both survive deduping. If a list is coming from inconsistent manual entry and
            needs case-insensitive deduping, lowercase everything first with a find-and-replace or
            another tool, then dedupe here.
          </p>
          <h3 className="text-base font-semibold text-foreground">
            Sort is natural, not lexicographic
          </h3>
          <p>
            Sorting is locale-aware with numeric awareness, meaning it does a natural sort rather
            than a strict character-by-character one — <code>item2</code> sorts before{" "}
            <code>item10</code>, where a naive lexicographic sort would put <code>item10</code>{" "}
            first because the character <code>1</code> comes before <code>2</code>. This matters
            most for lists that mix words and numbers, like version strings or numbered test cases.
          </p>
        </ContentSection>

        <RelatedTools
          exclude="/text-transform"
          related={["/case-converter", "/find-replace", "/json-csv-converter"]}
        />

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
