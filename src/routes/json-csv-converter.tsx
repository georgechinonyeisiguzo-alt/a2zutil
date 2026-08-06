import { createFileRoute, notFound } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { FEATURES } from "@/lib/feature-flags";
import { Braces, Diff, FileSpreadsheet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { CopyButton } from "@/components/tools/CopyButton";
import { ContentSection, FaqSection, RelatedTools, ToolHero } from "@/components/tools/ToolPage";
import { ToolTabs } from "@/components/tools/ToolTabs";
import { csvToJson, jsonToCsv } from "@/lib/json-csv";
import { AdBanner, AdRailLayout } from "@/components/ads/AdSlot";

export const Route = createFileRoute("/json-csv-converter")({
  beforeLoad: () => {
    if (!FEATURES.jsonCsvConverter) throw notFound();
  },
  head: ({ match }) => ({
    meta: [
      { title: "JSON to CSV Converter (and back) — a2zutil.dev" },
      {
        name: "description",
        content:
          "Convert a JSON array of objects to CSV, or a CSV file back to JSON, entirely in your browser. Handles nested values, quoting and type coercion.",
      },
      { property: "og:title", content: "JSON to CSV Converter — a2zutil.dev" },
      {
        property: "og:description",
        content: "Convert between JSON arrays of objects and CSV, client-side, free.",
      },
      { property: "og:url", content: "/json-csv-converter" },
      { property: "og:type", content: "article" },
    ],
    links: [{ rel: "canonical", href: `${match.context.origin}/json-csv-converter` }],
  }),
  component: JsonCsvPage,
});

const jsonTabs = [
  {
    to: "/json-formatter" as const,
    label: "Format",
    icon: Braces,
    enabled: FEATURES.jsonFormatter,
  },
  {
    to: "/json-csv-converter" as const,
    label: "CSV",
    icon: FileSpreadsheet,
    enabled: FEATURES.jsonCsvConverter,
  },
  {
    to: "/json-compare" as const,
    label: "Compare",
    icon: Diff,
    enabled: FEATURES.jsonCompare,
  },
].filter((t) => t.enabled);

type Direction = "jsonToCsv" | "csvToJson";

const directions: { key: Direction; label: string }[] = [
  { key: "jsonToCsv", label: "JSON → CSV" },
  { key: "csvToJson", label: "CSV → JSON" },
];

const sampleJson = `[
  { "id": 1, "name": "Ada Lovelace", "role": "Engineer" },
  { "id": 2, "name": "Grace Hopper", "role": "Engineer" }
]`;

const sampleCsv = `id,name,role\n1,Ada Lovelace,Engineer\n2,Grace Hopper,Engineer`;

function JsonCsvPage() {
  const [direction, setDirection] = useState<Direction>("jsonToCsv");
  const [input, setInput] = useState(sampleJson);

  const result = useMemo(() => {
    if (!input.trim()) return { value: "", error: "" };
    try {
      const value = direction === "jsonToCsv" ? jsonToCsv(input) : csvToJson(input);
      return { value, error: "" };
    } catch (e) {
      return { value: "", error: e instanceof Error ? e.message : "Could not convert that input." };
    }
  }, [input, direction]);

  function switchDirection(next: Direction) {
    setDirection(next);
    setInput(next === "jsonToCsv" ? sampleJson : sampleCsv);
  }

  return (
    <>
      <ToolTabs tabs={jsonTabs} />
      <AdRailLayout>
        <ToolHero
          title="JSON to CSV Converter"
          tagline="Convert a JSON array of objects to CSV, or a CSV file back to JSON, in your browser."
        />

        <section className="mx-auto max-w-6xl px-4 py-8">
          <div className="flex flex-wrap gap-2">
            {directions.map((d) => (
              <Button
                key={d.key}
                variant={direction === d.key ? "default" : "secondary"}
                onClick={() => switchDirection(d.key)}
              >
                {d.label}
              </Button>
            ))}
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <div className="card-surface flex min-h-[20rem] flex-col p-3">
              <p className="px-1 pb-2 text-xs font-medium text-muted-foreground">
                {direction === "jsonToCsv" ? "Input (JSON)" : "Input (CSV)"}
              </p>
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                spellCheck={false}
                placeholder={direction === "jsonToCsv" ? "Paste a JSON array…" : "Paste CSV…"}
                className="min-h-[16rem] flex-1 resize-y border-0 bg-transparent font-mono text-sm focus-visible:ring-0"
              />
              <div className="px-1 pt-2">
                <Button variant="ghost" size="sm" onClick={() => setInput("")}>
                  Clear
                </Button>
              </div>
            </div>

            <div className="card-surface min-h-[20rem] p-3">
              <div className="flex justify-between pb-2">
                <p className="px-1 text-xs font-medium text-muted-foreground">
                  {direction === "jsonToCsv" ? "Output (CSV)" : "Output (JSON)"}
                </p>
                <CopyButton value={result.value} />
              </div>
              {result.error ? (
                <p className="rounded-md border border-destructive px-3 py-2 font-mono text-xs text-destructive">
                  {result.error}
                </p>
              ) : (
                <pre className="min-h-[16rem] overflow-auto rounded-md bg-background p-3 font-mono text-sm whitespace-pre-wrap break-words">
                  <code>{result.value}</code>
                </pre>
              )}
            </div>
          </div>
        </section>

        <AdBanner wide />

        <ContentSection title="What is JSON to CSV conversion?">
          <p>
            JSON is the shape APIs return; CSV is the shape spreadsheets and data-import tools want.
            Converting a JSON array of objects to CSV means picking a column for every key that
            appears anywhere in the array, and lining every object&apos;s values up under the right
            column — even if some objects are missing a field. Converting back means treating the
            first CSV row as headers and reading every value as a typed field.
          </p>
          <p>
            The two formats aren&apos;t a clean round trip by nature — JSON has real nesting,
            arrays, booleans and <code>null</code>, while CSV is fundamentally a flat grid of text.
            Every JSON → CSV converter has to make a call about what happens to a nested object or
            array inside a field, and every CSV → JSON converter has to guess a type from a plain
            string. Knowing how this tool makes those calls matters more than the mechanics of the
            conversion itself.
          </p>
        </ContentSection>

        <ContentSection title="Why use this tool">
          <p>
            Both directions happen locally: no file uploads to a third-party converter, which
            matters when the data is a real export containing customer records. JSON → CSV collects
            the union of every object&apos;s keys as columns, quotes fields containing commas,
            quotes or newlines per RFC 4180, and serializes nested objects/arrays as inline JSON
            strings in their cell rather than silently dropping them or flattening them into columns
            you didn&apos;t ask for. CSV → JSON coerces numbers and <code>true</code>/
            <code>false</code> automatically, and everything else stays a string.
          </p>
          <p>
            A common use is turning an API response into something a non-technical teammate can open
            in a spreadsheet — pulling a JSON array of user records or event logs and handing over a
            CSV instead of asking them to read JSON. The reverse direction shows up just as often: a
            CSV exported from a spreadsheet or another tool needs to become a JSON array to seed a
            test fixture, feed a script, or POST to an API that only accepts JSON bodies.
          </p>
        </ContentSection>

        <AdBanner />

        <ContentSection title="Common conversion gotchas">
          <p>
            Mismatched keys across objects are the most frequent surprise: if only one row in a
            hundred has an <code>email</code> field, that row still gets its own <code>email</code>{" "}
            column, and every other row gets a blank cell there rather than the column being
            dropped. That&apos;s usually what you want, but it means a single outlier record can add
            a column that looks empty for everything else — worth checking for before assuming your
            data export is missing a field.
          </p>
          <p>
            Leading zeros are the classic CSV trap, and it happens after this tool, not during it:
            opening a converted CSV in Excel or Google Sheets, a value like{" "}
            <code>&quot;00042&quot;</code> gets auto-detected as the number 42 and silently loses
            its leading zeros the moment the file opens, even though the CSV text itself is correct.
            IDs, ZIP codes and phone numbers that carry meaningful leading zeros need to be treated
            as text on the spreadsheet side (or re-quoted) after conversion, not before.
          </p>
          <p>
            Dates have the same problem in reverse: a spreadsheet application will often reformat an
            ISO date string like <code>2026-03-05</code> into its own locale&apos;s date format the
            instant a CSV is opened, which is a spreadsheet-application behavior, not something this
            converter does — the JSON → CSV output preserves your date strings exactly as written.
          </p>
        </ContentSection>

        <ContentSection title="How to use it">
          <ol className="list-decimal space-y-2 pl-5">
            <li>Choose a direction: JSON → CSV or CSV → JSON.</li>
            <li>Paste your data on the left — a small sample is preloaded to try it out.</li>
            <li>
              Read the converted result on the right, or the error if the input isn&apos;t valid.
            </li>
            <li>Copy the result with the button above the output panel.</li>
          </ol>
        </ContentSection>

        <RelatedTools exclude="/json-csv-converter" />

        <AdBanner />

        <FaqSection
          title="JSON to CSV converter FAQ"
          items={[
            {
              q: "Is my data sent anywhere?",
              a: "No. Conversion in both directions runs entirely in your browser.",
            },
            {
              q: "What JSON shapes are supported for JSON → CSV?",
              a: "An array of flat objects, or a single object (treated as a one-row array). Deeply nested values are serialized as inline JSON strings in their cell rather than expanded into extra columns.",
            },
            {
              q: "What happens if objects have different keys?",
              a: "The CSV columns are the union of every key seen across all objects; missing fields are left blank for that row.",
            },
            {
              q: "How are types handled going from CSV to JSON?",
              a: 'Numeric-looking values become numbers, "true"/"false" become booleans, and everything else stays a string. Quote a value in the CSV if you need it to stay a string, e.g. a numeric ID.',
            },
            {
              q: "Does it handle quoted fields with commas or newlines?",
              a: "Yes, both directions follow RFC 4180 quoting rules.",
            },
            {
              q: "Why did my leading zeros disappear?",
              a: "That happens when the CSV is later opened in Excel or Sheets, which auto-detects numeric-looking text and strips leading zeros — the CSV text itself is unaffected. Format that column as text in the spreadsheet after opening, or keep the value quoted with a non-numeric character if it must survive as-is.",
            },
          ]}
        />

        <AdBanner />
      </AdRailLayout>
    </>
  );
}
