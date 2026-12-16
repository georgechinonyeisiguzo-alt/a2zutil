import { createFileRoute, notFound } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { FEATURES } from "@/lib/feature-flags";
import { JSON_COMPARE_HANDOFF_KEY } from "@/lib/json-compare-handoff";
import { JSON_TOOLS_SHARED_INPUT_KEY } from "@/lib/json-tools-shared-input";
import {
  AlertTriangle,
  Braces,
  CheckCircle2,
  Diff,
  FileSpreadsheet,
  Minus,
  Plus,
  Repeat,
} from "lucide-react";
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
import {
  diffJson,
  diffLines,
  formatDiffReport,
  prettyPrintSorted,
  type DiffEntry,
  type DiffLineRow,
} from "@/lib/json-diff";
import { JsonHighlight } from "@/components/tools/JsonHighlight";
import { AdBanner, AdRailLayout } from "@/components/ads/AdSlot";

export const Route = createFileRoute("/json-compare")({
  beforeLoad: () => {
    if (!FEATURES.jsonCompare) throw notFound();
  },
  head: ({ match }) => ({
    meta: [
      { title: "Free Online JSON Compare / Diff Tool — a2zutil.dev" },
      {
        name: "description",
        content:
          "Compare two JSON documents and see every added, removed and changed value, path by path. Key order never affects the result. Runs fully in your browser.",
      },
      { property: "og:title", content: "JSON Compare / Diff Tool — a2zutil.dev" },
      {
        property: "og:description",
        content: "Diff two JSON documents key by key, entirely in your browser. Free, no signup.",
      },
      { property: "og:url", content: `${match.context.origin}/json-compare` },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: `${match.context.origin}/json-compare` }],
  }),
  component: JsonComparePage,
});

const jsonTabs = [
  {
    to: "/json-formatter" as const,
    label: "JSON Formatter",
    icon: Braces,
    enabled: FEATURES.jsonFormatter,
  },
  {
    to: "/json-csv-converter" as const,
    label: "JSON to CSV",
    icon: FileSpreadsheet,
    enabled: FEATURES.jsonCsvConverter,
  },
  {
    to: "/json-compare" as const,
    label: "JSON Compare",
    icon: Diff,
    enabled: FEATURES.jsonCompare,
  },
].filter((t) => t.enabled);

const SAMPLE_LEFT = `{
  "id": 42,
  "name": "a2zutil.dev",
  "tags": ["json", "tools"],
  "active": true
}`;

const SAMPLE_RIGHT = `{
  "id": 42,
  "name": "a2zutil.dev",
  "tags": ["json", "tools", "diff"],
  "active": false,
  "version": 2
}`;

function locate(input: string, error: unknown): string {
  const msg = error instanceof Error ? error.message : String(error);
  const match = /position (\d+)/.exec(msg);
  if (!match) return msg;
  const pos = Number(match[1]);
  const before = input.slice(0, pos);
  const line = before.split("\n").length;
  const column = pos - before.lastIndexOf("\n");
  return `${msg} (line ${line}, column ${column})`;
}

const badgeStyles: Record<DiffEntry["kind"], string> = {
  added: "border-success/40 text-success",
  removed: "border-destructive/40 text-destructive",
  changed: "border-accent/40 text-accent",
};

const badgeLabels: Record<DiffEntry["kind"], string> = {
  added: "Added",
  removed: "Removed",
  changed: "Changed",
};

function preview(value: unknown): string {
  return value === undefined ? "undefined" : JSON.stringify(value);
}

const lineBg: Record<"same" | "removed" | "added", string> = {
  same: "",
  removed: "bg-destructive/15",
  added: "bg-success/15",
};

function DiffPane({ rows, side }: { rows: DiffLineRow[]; side: "left" | "right" }) {
  return (
    <div className="min-h-[14rem] overflow-auto rounded-md bg-background p-3 font-mono text-xs leading-relaxed">
      {rows.map((row, i) => {
        const cell = side === "left" ? row.left : row.right;
        if (!cell) {
          return (
            <div key={i} className="whitespace-pre px-2 text-transparent">
              &nbsp;
            </div>
          );
        }
        return (
          <div key={i} className={`flex whitespace-pre px-2 ${lineBg[cell.kind]}`}>
            <span
              className={`mr-2 shrink-0 select-none ${
                cell.kind === "removed"
                  ? "text-destructive"
                  : cell.kind === "added"
                    ? "text-success"
                    : "text-transparent"
              }`}
            >
              {cell.kind === "removed" ? "-" : cell.kind === "added" ? "+" : " "}
            </span>
            <span className="min-w-0">
              <JsonHighlight code={cell.text} />
            </span>
          </div>
        );
      })}
    </div>
  );
}

function JsonComparePage() {
  const [left, setLeft] = useState(SAMPLE_LEFT);
  const [right, setRight] = useState(SAMPLE_RIGHT);

  // One-time consume: another tool (e.g. the Webhook) can hand off
  // a single JSON document into the left panel via sessionStorage. Falls
  // back to whatever's carried over from Format/CSV if there's no handoff.
  useEffect(() => {
    const handoff = window.sessionStorage.getItem(JSON_COMPARE_HANDOFF_KEY);
    if (handoff) {
      setLeft(handoff);
      window.sessionStorage.removeItem(JSON_COMPARE_HANDOFF_KEY);
      return;
    }
    const carried = window.sessionStorage.getItem(JSON_TOOLS_SHARED_INPUT_KEY);
    if (carried) setLeft(carried);
  }, []);

  const updateLeft = (value: string) => {
    setLeft(value);
    window.sessionStorage.setItem(JSON_TOOLS_SHARED_INPUT_KEY, value);
  };

  const result = useMemo(() => {
    if (!left.trim() || !right.trim()) return { entries: null, error: "" };
    try {
      return { entries: diffJson(left, right), error: "" };
    } catch (error) {
      const isLeftBad = (() => {
        try {
          JSON.parse(left);
          return false;
        } catch {
          return true;
        }
      })();
      const side = isLeftBad ? "left" : "right";
      const message = locate(isLeftBad ? left : right, error);
      return { entries: null, error: `Invalid JSON on the ${side} side — ${message}` };
    }
  }, [left, right]);

  const swap = () => {
    updateLeft(right);
    setRight(left);
  };

  const clear = () => {
    updateLeft("");
    setRight("");
  };

  const counts = useMemo(() => {
    if (!result.entries) return null;
    return {
      added: result.entries.filter((e) => e.kind === "added").length,
      removed: result.entries.filter((e) => e.kind === "removed").length,
      changed: result.entries.filter((e) => e.kind === "changed").length,
    };
  }, [result.entries]);

  const lineDiffRows = useMemo(() => {
    if (!result.entries) return null;
    return diffLines(prettyPrintSorted(left), prettyPrintSorted(right));
  }, [left, right, result.entries]);

  return (
    <>
      <ToolTabs tabs={jsonTabs} />
      <AdRailLayout>
        <ToolHero
          title="JSON Compare"
          tagline="Paste two JSON documents to see every added, removed and changed value between them, path by path. Key order never affects the result."
        />

        <section className="mx-auto max-w-6xl px-4 py-8">
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" onClick={swap}>
              <Repeat /> Swap sides
            </Button>
            <Button variant="ghost" onClick={clear}>
              Clear
            </Button>
          </div>

          <HowToUse
            steps={[
              "Paste the original JSON into the left panel and the updated version into the right.",
              "A colored, line-by-line view appears automatically as you type — red lines were removed or changed on the left, green lines were added or changed on the right.",
              <>
                Use <strong>Swap sides</strong> to flip which document is treated as the original,
                or <strong>Clear</strong> to start over.
              </>,
              <>
                Press <strong>Copy report</strong> to put the full diff on your clipboard.
              </>,
            ]}
          />

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <div className="card-surface flex min-h-[18rem] flex-col p-3">
              <p className="px-1 pb-2 text-xs font-medium text-muted-foreground">Left (A)</p>
              <Textarea
                value={left}
                onChange={(e) => updateLeft(e.target.value)}
                spellCheck={false}
                placeholder="Paste the original JSON here…"
                className="min-h-[14rem] flex-1 resize-none min-[480px]:resize-y border-0 bg-transparent font-mono text-sm focus-visible:ring-0"
              />
            </div>
            <div className="card-surface flex min-h-[18rem] flex-col p-3">
              <p className="px-1 pb-2 text-xs font-medium text-muted-foreground">Right (B)</p>
              <Textarea
                value={right}
                onChange={(e) => setRight(e.target.value)}
                spellCheck={false}
                placeholder="Paste the updated JSON here…"
                className="min-h-[14rem] flex-1 resize-none min-[480px]:resize-y border-0 bg-transparent font-mono text-sm focus-visible:ring-0"
              />
            </div>
          </div>

          {lineDiffRows ? (
            <div className="mt-4">
              <p className="px-1 text-xs text-muted-foreground">
                Keys are sorted alphabetically below so both sides line up — that&apos;s a display
                order for comparison only, not what you typed.
              </p>
              <div className="mt-2 grid gap-4 lg:grid-cols-2">
                <div className="card-surface flex flex-col p-3">
                  <p className="px-1 pb-2 text-xs font-medium text-muted-foreground">
                    Left (A) — removed/changed in red
                  </p>
                  <DiffPane rows={lineDiffRows} side="left" />
                </div>
                <div className="card-surface flex flex-col p-3">
                  <p className="px-1 pb-2 text-xs font-medium text-muted-foreground">
                    Right (B) — added/changed in green
                  </p>
                  <DiffPane rows={lineDiffRows} side="right" />
                </div>
              </div>
            </div>
          ) : null}

          <div className="card-surface mt-4 p-3">
            <div className="flex items-center justify-between gap-2 px-1 pb-2">
              <p className="text-xs font-medium text-muted-foreground">Differences</p>
              {result.entries ? (
                <CopyButton value={formatDiffReport(result.entries)} label="Copy report" />
              ) : null}
            </div>

            {result.error ? (
              <p className="flex items-start gap-2 rounded-md border border-destructive px-3 py-2 font-mono text-xs text-destructive">
                <AlertTriangle className="mt-px size-4 shrink-0" />
                <span className="min-w-0 break-words">{result.error}</span>
              </p>
            ) : !result.entries ? (
              <p className="rounded-md border border-border px-3 py-2 text-xs text-muted-foreground">
                Paste JSON into both panels to compare them.
              </p>
            ) : result.entries.length === 0 ? (
              <p className="flex items-center gap-2 rounded-md border border-border px-3 py-2 font-mono text-xs text-success">
                <CheckCircle2 className="size-4 shrink-0" />
                No differences — the documents are structurally identical.
              </p>
            ) : (
              <div>
                <p className="px-1 pb-2 font-mono text-xs text-muted-foreground">
                  {counts!.added} added · {counts!.removed} removed · {counts!.changed} changed
                </p>
                <ul className="max-h-[28rem] space-y-1.5 overflow-auto">
                  {result.entries.map((entry, i) => (
                    <li
                      key={i}
                      className="flex flex-wrap items-start gap-2 rounded-md bg-background p-2 font-mono text-xs"
                    >
                      <span
                        className={`inline-flex shrink-0 items-center gap-1 rounded border px-1.5 py-0.5 ${badgeStyles[entry.kind]}`}
                      >
                        {entry.kind === "added" ? (
                          <Plus className="size-3" />
                        ) : entry.kind === "removed" ? (
                          <Minus className="size-3" />
                        ) : null}
                        {badgeLabels[entry.kind]}
                      </span>
                      <span className="min-w-0 break-words text-foreground">{entry.path}</span>
                      <span className="min-w-0 break-words text-muted-foreground">
                        {entry.kind === "added"
                          ? preview(entry.right)
                          : entry.kind === "removed"
                            ? preview(entry.left)
                            : `${preview(entry.left)} → ${preview(entry.right)}`}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        <AdBanner wide />

        <ContentSection title="What is a JSON diff?">
          <p>
            Two JSON documents can look almost identical and still differ in ways that are hard to
            spot by eye — an extra field, a boolean flipped, a number changed three levels deep. A
            JSON diff walks both documents key by key and array index by index, reporting exactly
            which paths were added, removed, or changed, instead of making you scan two walls of
            text for the one line that moved.
          </p>
          <p>
            This matters most when comparing API responses across versions, config files across
            environments, or a request body against an expected fixture in a test. Key order in an
            object never changes its meaning, so this tool ignores it — only the actual keys and
            values are compared.
          </p>
        </ContentSection>

        <ContentSection title="Why use this JSON compare tool">
          <p>
            It runs entirely in your browser: both documents are parsed and diffed locally and never
            sent anywhere, so it is safe to compare a real API response or config containing
            internal data.
          </p>
          <p>
            The result is a flat, readable list of paths — <code>user.address.zip</code>,{" "}
            <code>items[2].price</code> — each tagged as added, removed, or changed, with the old
            and new value shown inline. Copy the report as plain text to paste into a PR description
            or a bug report.
          </p>
        </ContentSection>

        <ContentSection title="Reading the diff correctly">
          <h3 className="text-base font-semibold text-foreground">
            Arrays are diffed positionally, not by matching
          </h3>
          <p>
            Arrays are compared by index, not by matching similar objects together — this is the
            single most important thing to know when reading array diffs. If an array of objects
            gets reordered but no individual object actually changed, every index still shows as
            &quot;changed&quot;, because the object now sitting at index 2 is being compared against
            whatever used to be at index 2, not matched up with its old self elsewhere in the array.
            That&apos;s not a bug in the diff — it&apos;s an accurate description of what changed
            positionally — but it can look alarming for a change that&apos;s really just a re-sort.
          </p>
          <h3 className="text-base font-semibold text-foreground">
            &quot;1&quot; vs. 1 — type changes count as real changes
          </h3>
          <p>
            A type change and a value change look similar but mean different things: the string{" "}
            <code>&quot;1&quot;</code> and the number <code>1</code> are different values in JSON
            even though they&apos;d compare equal with loose equality in JavaScript, and this tool
            reports that as a real change — which matters most when comparing a response before and
            after an API started returning numeric IDs as strings, a change that&apos;s easy to miss
            by eye but breaks strict-equality checks downstream.
          </p>
          <h3 className="text-base font-semibold text-foreground">Null vs. missing keys</h3>
          <p>
            A key that&apos;s present with a value of <code>null</code> is reported differently from
            a key that&apos;s absent entirely — the former is a &quot;changed&quot; entry (old value
            to <code>null</code>, or vice versa), the latter is &quot;added&quot; or
            &quot;removed&quot;. That distinction matters for APIs where a field being explicitly
            nulled and a field being omitted mean genuinely different things to the client consuming
            it.
          </p>
        </ContentSection>

        <RelatedTools
          exclude="/json-compare"
          related={["/json-formatter", "/json-csv-converter", "/find-replace"]}
        />

        <AdBanner />

        <FaqSection
          title="JSON compare FAQ"
          items={[
            {
              q: "Is my JSON sent to a server?",
              a: "No. Both documents are parsed and compared in your browser. Neither ever leaves your device.",
            },
            {
              q: "Does key order matter?",
              a: "No. Objects are compared by key and value, not by the order keys appear in — reordering keys never produces a diff.",
            },
            {
              q: "Does array order matter?",
              a: "Yes. Arrays are compared index by index, so [1, 2] and [2, 1] are reported as changed at index 0 and 1.",
            },
            {
              q: "What happens if a value changes type, like a string to a number?",
              a: "It's reported as a single changed entry at that path showing the old and new value, rather than being diffed further.",
            },
            {
              q: "What if one side isn't valid JSON?",
              a: "The tool reports which side failed to parse and the line/column where parsing stopped, the same way the JSON Formatter does.",
            },
            {
              q: "Can I copy the results?",
              a: "Yes — the Copy report button puts a plain-text list of every added, removed and changed path on your clipboard.",
            },
          ]}
        />

        <AdBanner />
      </AdRailLayout>
    </>
  );
}
