import { createFileRoute, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { FEATURES } from "@/lib/feature-flags";
import { AlertTriangle, Braces, CheckCircle2, Diff, FileSpreadsheet, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { CopyButton } from "@/components/tools/CopyButton";
import { JsonHighlight } from "@/components/tools/JsonHighlight";
import { ContentSection, FaqSection, RelatedTools, ToolHero } from "@/components/tools/ToolPage";
import { ToolTabs } from "@/components/tools/ToolTabs";
import { parseJsonLenient } from "@/lib/json-repair";
import { AdBanner, AdRailLayout } from "@/components/ads/AdSlot";

export const Route = createFileRoute("/json-formatter")({
  beforeLoad: () => {
    if (!FEATURES.jsonFormatter) throw notFound();
  },
  head: ({ match }) => ({
    meta: [
      { title: "JSON Formatter, Validator & Minifier — a2zutil.dev" },
      {
        name: "description",
        content:
          "Free online JSON formatter: pretty-print, minify, validate with error positions, and escape or unescape JSON strings. Automatically repairs common invalid JSON. Runs fully in your browser.",
      },
      { property: "og:title", content: "JSON Formatter, Validator & Minifier — a2zutil.dev" },
      {
        property: "og:description",
        content:
          "Pretty-print, minify, validate and escape JSON entirely in your browser. Free, no signup.",
      },
      { property: "og:url", content: "/json-formatter" },
      { property: "og:type", content: "article" },
    ],
    links: [{ rel: "canonical", href: `${match.context.origin}/json-formatter` }],
  }),
  component: JsonFormatterPage,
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

const SAMPLE = '{"id":42,"name":"a2zutil.dev","tags":["json","tools"],"active":true}';

type Status = { kind: "idle" | "ok" | "repaired" | "error"; message?: string };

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

function JsonFormatterPage() {
  const [input, setInput] = useState(SAMPLE);
  const [output, setOutput] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [indent, setIndent] = useState(2);

  const run = (fn: () => { output: string; kind: "ok" | "repaired"; message: string }) => {
    try {
      const result = fn();
      setOutput(result.output);
      setStatus({ kind: result.kind, message: result.message });
    } catch (error) {
      setOutput("");
      setStatus({ kind: "error", message: locate(input, error) });
    }
  };

  const format = () =>
    run(() => {
      const { value, repaired } = parseJsonLenient(input);
      return {
        output: JSON.stringify(value, null, indent),
        kind: repaired ? "repaired" : "ok",
        message: repaired
          ? "Not strict JSON — repaired (quoted keys/strings, dropped trailing commas) and formatted"
          : "Valid JSON — formatted",
      };
    });
  const minify = () =>
    run(() => {
      const { value, repaired } = parseJsonLenient(input);
      return {
        output: JSON.stringify(value),
        kind: repaired ? "repaired" : "ok",
        message: repaired ? "Not strict JSON — repaired and minified" : "Valid JSON — minified",
      };
    });
  const validate = () => {
    try {
      JSON.parse(input);
      setOutput(JSON.stringify(JSON.parse(input), null, indent));
      setStatus({ kind: "ok", message: "Valid JSON" });
    } catch (strictError) {
      setOutput("");
      try {
        parseJsonLenient(input);
        setStatus({
          kind: "error",
          message: `${locate(input, strictError)} — but this looks fixable (unquoted keys, single quotes, trailing commas, etc.): press Beautify to auto-repair it.`,
        });
      } catch {
        setStatus({ kind: "error", message: locate(input, strictError) });
      }
    }
  };
  const stringify = () =>
    run(() => ({
      output: JSON.stringify(input),
      kind: "ok",
      message: "Escaped as a JSON string literal",
    }));
  const unstringify = () =>
    run(() => {
      const parsed: unknown = JSON.parse(input);
      if (typeof parsed !== "string") throw new Error("Input is not a JSON string literal");
      return { output: parsed, kind: "ok", message: "Unescaped string literal" };
    });

  const clear = () => {
    setInput("");
    setOutput("");
    setStatus({ kind: "idle" });
  };

  return (
    <>
      <ToolTabs tabs={jsonTabs} />
      <AdRailLayout>
        <ToolHero
          title="JSON Formatter & Validator"
          tagline="Paste raw or minified JSON — even slightly invalid JSON with unquoted keys or trailing commas — to pretty-print it with syntax highlighting, minify it, validate it with the exact error location, or escape it as a string literal."
        />

        <section className="mx-auto max-w-6xl px-4 py-8">
          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={format}>Beautify</Button>
            <Button variant="secondary" onClick={minify}>
              Minify
            </Button>
            <Button variant="secondary" onClick={validate}>
              Validate
            </Button>
            <Button variant="secondary" onClick={stringify}>
              Stringify
            </Button>
            <Button variant="secondary" onClick={unstringify}>
              Unstringify
            </Button>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <label htmlFor="indent">Indent</label>
              <select
                id="indent"
                value={indent}
                onChange={(e) => setIndent(Number(e.target.value))}
                className="h-8 rounded-md border border-input bg-surface px-2 text-sm text-foreground"
              >
                <option value={2}>2 spaces</option>
                <option value={4}>4 spaces</option>
                <option value={8}>8 spaces</option>
              </select>
            </div>
            <Button variant="ghost" onClick={clear}>
              Clear
            </Button>
          </div>

          {status.kind !== "idle" ? (
            <p
              className={`mt-4 flex items-start gap-2 rounded-md border px-3 py-2 font-mono text-xs ${
                status.kind === "ok"
                  ? "border-border text-success"
                  : status.kind === "repaired"
                    ? "border-amber-500/40 text-amber-600 dark:text-amber-500"
                    : "border-destructive text-destructive"
              }`}
            >
              {status.kind === "ok" ? (
                <CheckCircle2 className="mt-px size-4 shrink-0" />
              ) : status.kind === "repaired" ? (
                <Wrench className="mt-px size-4 shrink-0" />
              ) : (
                <AlertTriangle className="mt-px size-4 shrink-0" />
              )}
              <span className="min-w-0 break-words">{status.message}</span>
            </p>
          ) : null}

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <div className="card-surface flex min-h-[22rem] flex-col p-3">
              <p className="px-1 pb-2 text-xs font-medium text-muted-foreground">Input</p>
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                spellCheck={false}
                placeholder="Paste JSON here…"
                className="min-h-[18rem] flex-1 resize-y border-0 bg-transparent font-mono text-sm focus-visible:ring-0"
              />
            </div>
            <div className="card-surface flex min-h-[22rem] flex-col p-3">
              <div className="flex items-center justify-between gap-2 px-1 pb-2">
                <p className="text-xs font-medium text-muted-foreground">Output</p>
                <CopyButton value={output} />
              </div>
              <pre className="flex-1 overflow-auto rounded-md bg-background p-3 font-mono text-sm whitespace-pre-wrap break-words">
                <code>
                  <JsonHighlight code={output} />
                </code>
              </pre>
            </div>
          </div>
        </section>

        <AdBanner wide />

        <ContentSection title="What is JSON formatting?">
          <p>
            JSON (JavaScript Object Notation) is the default data format for web APIs, config files
            and logs. Machines happily read it as one long line, but people cannot. JSON formatting —
            also called pretty-printing or beautifying — re-indents that single line into a nested,
            readable structure so you can see which keys belong to which objects and where an array
            begins and ends.
          </p>
          <p>
            Formatting also acts as a validation step. A formatter has to parse the document before it
            can re-print it, so an unterminated string, a trailing comma or a missing brace surfaces
            immediately with the position where the parser gave up. That is usually faster than
            hunting for the problem by eye.
          </p>
          <p>
            Minifying is the reverse operation: every optional space and newline is stripped so the
            payload is as small as possible for transport or storage. Stringifying wraps the whole
            document in quotes and escapes it, which is what you need when JSON has to be embedded
            inside another JSON field, an environment variable, or a test fixture.
          </p>
        </ContentSection>

        <ContentSection title="Why use this JSON formatter">
          <p>
            It runs entirely in your browser. Nothing you paste is uploaded, logged or stored, which
            means you can safely format a real API response containing customer records or internal
            IDs — something you should never do on a site that posts your input to a server.
          </p>
          <p>
            It is also fast and free with no request limits, no account, and no interstitial ads over
            the editor. The tool area is deliberately kept clean; explanatory content lives below it,
            out of your way.
          </p>
          <p>
            Beyond pretty-printing, you get minify, validate with line and column reporting, and both
            directions of string escaping in a single page, so you rarely need a second tab.
          </p>
        </ContentSection>

        <ContentSection title="Common JSON errors, decoded">
          <p>
            A trailing comma after the last item in an object or array — easy to leave behind after
            deleting a field — is valid in JavaScript object literals but not in strict JSON, and is
            one of the most common validation failures for hand-edited config files. Unquoted keys and
            single-quoted strings are the other frequent source: a payload copy-pasted out of
            JavaScript source code — an object literal rather than a JSON document — fails strict
            validation for exactly this reason. <strong>Beautify</strong> and <strong>Minify</strong>{" "}
            now repair all three automatically: unquoted or single-quoted keys get double-quoted,
            single-quoted string values are re-quoted, trailing commas are dropped, {"//"} and{" "}
            {"/* */"} comments are stripped, and Python/JS-style{" "}
            <code>True</code>/<code>False</code>/<code>None</code>/<code>undefined</code> are mapped
            to their JSON equivalents — so something like{" "}
            <code>{"{email:george@mail.com}"}</code> becomes{" "}
            <code>{'{"email":"george@mail.com"}'}</code> without manual cleanup.{" "}
            <strong>Validate</strong> still reports strict-JSON errors with the exact position, since
            its job is to tell you whether input is standards-compliant.
          </p>
          <p>
            Duplicate keys are a quieter issue because they don&apos;t fail validation at all — the
            JSON spec doesn&apos;t forbid them, and most parsers, including the browser&apos;s,
            silently keep the last occurrence and discard the earlier one. If a formatted document has
            fewer effective fields than you expect, scanning for an accidentally duplicated key is
            worth doing even though the formatter won&apos;t flag it as an error.
          </p>
          <p>
            <code>NaN</code>, <code>Infinity</code> and <code>undefined</code> are valid JavaScript
            but not valid JSON — a value serialized from a JavaScript number that happened to be{" "}
            <code>NaN</code> (a failed calculation, for instance) produces invalid JSON on the way
            out. The repair step maps all three to <code>null</code>, the closest lossless
            representation JSON has, but it&apos;s still worth checking for at the source, since
            re-parsing silently turns a calculation error into a null value downstream.
          </p>
        </ContentSection>

        <AdBanner />

        <ContentSection title="How to use it">
          <ol className="list-decimal space-y-2 pl-5">
            <li>Paste your raw, minified, or slightly invalid JSON into the input panel.</li>
            <li>Pick an indent width if you want something other than two spaces.</li>
            <li>
              Press <strong>Beautify</strong> to pretty-print, or <strong>Minify</strong> to compact
              it. Both auto-repair common invalid JSON and flag when they did.
            </li>
            <li>
              Use <strong>Validate</strong> to check strict JSON compliance and see the exact error
              position if it fails.
            </li>
            <li>
              Use <strong>Stringify</strong> or <strong>Unstringify</strong> to escape or unescape the
              JSON as a string literal.
            </li>
            <li>
              Press <strong>Copy</strong> to put the result on your clipboard, or{" "}
              <strong>Clear</strong> to start over.
            </li>
          </ol>
        </ContentSection>

        <RelatedTools exclude="/json-formatter" />

        <AdBanner />

        <FaqSection
          title="JSON formatter FAQ"
          items={[
            {
              q: "Is my JSON sent to a server?",
              a: "No. Parsing and formatting happen in your browser with the native JSON engine (falling back to a local repair parser for invalid input). The text never leaves your device.",
            },
            {
              q: "My JSON has unquoted keys or single quotes — can it still be formatted?",
              a: 'Yes. Beautify and Minify automatically repair unquoted/single-quoted keys, single-quoted string values, trailing commas, // and /* */ comments, and Python-style True/False/None. The status message tells you when a repair happened, e.g. {email:george@mail.com} becomes {"email":"george@mail.com"}.',
            },
            {
              q: "Why does Validate still say my JSON is invalid?",
              a: "Validate checks strict JSON compliance and reports the exact line and column where parsing stopped. If the input is fixable, the error message says so — use Beautify to auto-repair it.",
            },
            {
              q: "What is the difference between minify and stringify?",
              a: "Minify removes whitespace but keeps the document as JSON. Stringify converts the whole document into a single escaped string value that can be embedded inside another JSON document.",
            },
            {
              q: "Can it handle very large files?",
              a: "Large documents work, but everything runs on the main thread of your browser, so multi-megabyte payloads may pause the page briefly while parsing.",
            },
            {
              q: "Does formatting change my data?",
              a: "Only whitespace changes for already-valid JSON. When repair runs on invalid input, the fixes are limited to quoting, comma and literal cleanup — no values are reinterpreted, except NaN/Infinity/undefined, which become null since JSON has no equivalent.",
            },
            {
              q: "Can I choose the indentation?",
              a: "Yes — two, four or eight spaces via the indent selector next to the action buttons.",
            },
            { q: "Is there a usage limit?", a: "No. There is no limit, no account and no cost." },
          ]}
        />

        <AdBanner />
      </AdRailLayout>
    </>
  );
}
