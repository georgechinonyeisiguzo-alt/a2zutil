import { createFileRoute, notFound } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { FEATURES } from "@/lib/feature-flags";
import { AlertTriangle, Braces, CheckCircle2, Diff, FileSpreadsheet, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { CopyButton } from "@/components/tools/CopyButton";
import { JsonHighlight } from "@/components/tools/JsonHighlight";
import {
  ContentSection,
  FaqSection,
  HowToUse,
  RelatedTools,
  ToolHero,
} from "@/components/tools/ToolPage";
import { ToolTabs } from "@/components/tools/ToolTabs";
import { Tablist } from "@/components/tools/Tablist";
import { parseJsonLenient, parseKeyValueTuple } from "@/lib/json-repair";
import { JSON_TOOLS_SHARED_INPUT_KEY } from "@/lib/json-tools-shared-input";
import { AdBanner, AdRailLayout } from "@/components/ads/AdSlot";

type Mode = "beautify" | "transform" | "minify" | "stringify" | "unstringify";
const MODE_KEYS: Mode[] = ["beautify", "transform", "minify", "stringify", "unstringify"];

export const Route = createFileRoute("/json-formatter")({
  validateSearch: (search: Record<string, unknown>): { mode?: Mode | undefined } => ({
    mode:
      typeof search["mode"] === "string" && MODE_KEYS.includes(search["mode"] as Mode)
        ? (search["mode"] as Mode)
        : undefined,
  }),
  beforeLoad: () => {
    if (!FEATURES.jsonFormatter) throw notFound();
  },
  head: ({ match }) => ({
    meta: [
      { title: "Free JSON Formatter — jsonformatter.org Alternative — a2zutil.dev" },
      {
        name: "description",
        content:
          "A free, no-signup alternative to jsonformatter.org: pretty-print, minify, validate with error positions, and auto-repair common invalid JSON — entirely in your browser, nothing uploaded.",
      },
      {
        property: "og:title",
        content: "JSON Formatter — jsonformatter.org Alternative — a2zutil.dev",
      },
      {
        property: "og:description",
        content:
          "Pretty-print, minify, validate and escape JSON entirely in your browser. Free, no signup.",
      },
      { property: "og:url", content: `${match.context.origin}/json-formatter` },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: `${match.context.origin}/json-formatter` }],
  }),
  component: JsonFormatterPage,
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

const SAMPLE = '{"id":42,"name":"a2zutil.dev","tags":["json","tools"],"active":true}';

const modes: { key: Mode; label: string; title: string }[] = [
  { key: "beautify", label: "Beautify", title: "Pretty-print JSON with indentation" },
  {
    key: "transform",
    label: "Transform",
    title: "Convert a (key=value, ...) tuple string into JSON",
  },
  { key: "minify", label: "Minify", title: "Collapse JSON to a single line" },
  { key: "stringify", label: "Stringify", title: "Escape text as a JSON string literal" },
  {
    key: "unstringify",
    label: "Unstringify",
    title: "Unescape a JSON string literal back to text",
  },
];

const outputPlaceholders: Record<Mode, string> = {
  beautify: "Pretty-printed JSON will appear here.",
  transform: "Converted JSON will appear here.",
  minify: "Minified JSON will appear here.",
  stringify: "The escaped JSON string literal will appear here.",
  unstringify: "The unescaped text will appear here.",
};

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
  const { mode: modeParam } = Route.useSearch();
  const navigate = Route.useNavigate();
  const mode = modeParam ?? "beautify";
  const setMode = (next: Mode) => navigate({ search: (prev) => ({ ...prev, mode: next }) });

  const [input, setInput] = useState(SAMPLE);
  const [indent, setIndent] = useState(2);

  // Carry input in from a sibling JSON tool (Format/CSV/Compare) so switching
  // between them doesn't discard what was pasted in favor of the sample.
  useEffect(() => {
    const carried = window.sessionStorage.getItem(JSON_TOOLS_SHARED_INPUT_KEY);
    if (carried) setInput(carried);
  }, []);

  const updateInput = (value: string) => {
    setInput(value);
    window.sessionStorage.setItem(JSON_TOOLS_SHARED_INPUT_KEY, value);
  };

  // Transforms live as you type — matches the Text tool's behavior instead
  // of requiring a button press per mode.
  const transformed = useMemo((): {
    output: string;
    kind: "ok" | "repaired" | "error";
    message: string;
  } => {
    try {
      if (mode === "beautify") {
        const { value, repaired } = parseJsonLenient(input);
        return {
          output: JSON.stringify(value, null, indent),
          kind: repaired ? "repaired" : "ok",
          message: repaired
            ? "Not strict JSON — repaired (quoted keys/strings, dropped trailing commas) and formatted"
            : "Valid JSON — formatted",
        };
      }
      if (mode === "transform") {
        const value = parseKeyValueTuple(input);
        return {
          output: JSON.stringify(value, null, indent),
          kind: "repaired",
          message: "Transformed a (key=value, ...) tuple into JSON and formatted",
        };
      }
      if (mode === "minify") {
        const { value, repaired } = parseJsonLenient(input);
        return {
          output: JSON.stringify(value),
          kind: repaired ? "repaired" : "ok",
          message: repaired ? "Not strict JSON — repaired and minified" : "Valid JSON — minified",
        };
      }
      if (mode === "stringify") {
        return {
          output: JSON.stringify(input),
          kind: "ok",
          message: "Escaped as a JSON string literal",
        };
      }
      const parsed: unknown = JSON.parse(input);
      if (typeof parsed !== "string") throw new Error("Input is not a JSON string literal");
      return { output: parsed, kind: "ok", message: "Unescaped string literal" };
    } catch (error) {
      return { output: "", kind: "error", message: locate(input, error) };
    }
  }, [input, mode, indent]);

  // Independent of mode — an always-live strict-compliance check next to the
  // input, rather than a separate Validate button/mode.
  const validity = useMemo((): { valid: boolean; message: string } | null => {
    if (!input) return null;
    try {
      JSON.parse(input);
      return { valid: true, message: "Valid JSON" };
    } catch (strictError) {
      try {
        parseJsonLenient(input);
        return {
          valid: false,
          message: `${locate(input, strictError)} — but this looks fixable (unquoted keys, single quotes, trailing commas, etc.): switch to Beautify to auto-repair it.`,
        };
      } catch {
        return { valid: false, message: locate(input, strictError) };
      }
    }
  }, [input]);

  const clear = () => {
    updateInput("");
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
          <Tablist
            label="Output mode"
            options={modes}
            value={mode}
            onChange={setMode}
            panelId="json-panel"
          />

          <HowToUse
            steps={[
              "Paste your raw, minified, or slightly invalid JSON into the input panel.",
              <>
                The <strong>Valid JSON</strong> indicator next to the input updates live and shows
                the exact error position if your input isn&apos;t strict JSON.
              </>,
              <>
                Switch to <strong>Beautify</strong> to pretty-print, or <strong>Minify</strong> to
                compact it, as you type. Both auto-repair common invalid JSON and flag when they
                did. Pick an indent width if you want something other than two spaces.
              </>,
              <>
                Switch to <strong>Transform</strong> to convert a non-JSON{" "}
                <code>(key=value, ...)</code> tuple — e.g. a Java/Kotlin <code>toString()</code>{" "}
                dump — into JSON.
              </>,
              <>
                Switch to <strong>Stringify</strong> or <strong>Unstringify</strong> to escape or
                unescape the JSON as a string literal.
              </>,
              <>
                Press <strong>Copy</strong> to put the result on your clipboard, or{" "}
                <strong>Clear</strong> to start over.
              </>,
            ]}
          />

          <div className="mt-2 flex flex-wrap items-center gap-2">
            {mode === "beautify" || mode === "transform" ? (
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
            ) : null}
            <Button variant="ghost" onClick={clear}>
              Clear
            </Button>
          </div>

          {input ? (
            <p
              role="status"
              aria-live="polite"
              className={`mt-4 flex items-start gap-2 rounded-md border px-3 py-2 font-mono text-xs ${
                transformed.kind === "ok"
                  ? "border-border text-success"
                  : transformed.kind === "repaired"
                    ? "border-amber-500/40 text-amber-600 dark:text-amber-500"
                    : "border-destructive text-destructive"
              }`}
            >
              {transformed.kind === "ok" ? (
                <CheckCircle2 className="mt-px size-4 shrink-0" />
              ) : transformed.kind === "repaired" ? (
                <Wrench className="mt-px size-4 shrink-0" />
              ) : (
                <AlertTriangle className="mt-px size-4 shrink-0" />
              )}
              <span className="min-w-0 break-words">{transformed.message}</span>
            </p>
          ) : null}

          <div
            id="json-panel"
            role="tabpanel"
            aria-labelledby={`json-panel-tab-${mode}`}
            tabIndex={0}
            className="mt-4 grid gap-4 lg:grid-cols-2"
          >
            <div className="card-surface flex min-h-[22rem] flex-col p-3">
              <div className="flex items-center justify-between gap-2 px-1 pb-2">
                <p className="text-xs font-medium text-muted-foreground">Input</p>
                {validity ? (
                  <span
                    role="status"
                    aria-live="polite"
                    className={`flex items-center gap-1 text-xs ${
                      validity.valid ? "text-success" : "text-amber-600 dark:text-amber-500"
                    }`}
                    title={validity.message}
                  >
                    {validity.valid ? (
                      <CheckCircle2 className="size-3.5" />
                    ) : (
                      <AlertTriangle className="size-3.5" />
                    )}
                    {validity.valid ? "Valid JSON" : "Invalid JSON"}
                  </span>
                ) : null}
              </div>
              <Textarea
                value={input}
                onChange={(e) => updateInput(e.target.value)}
                spellCheck={false}
                placeholder="Paste JSON here…"
                className="min-h-[18rem] flex-1 resize-none min-[480px]:resize-y border-0 bg-transparent font-mono text-sm focus-visible:ring-0"
              />
            </div>
            <div className="card-surface flex min-h-[22rem] flex-col p-3">
              <div className="flex items-center justify-between gap-2 px-1 pb-2">
                <p className="text-xs font-medium text-muted-foreground">Output</p>
                <CopyButton value={transformed.output} />
              </div>
              <pre className="flex-1 overflow-auto rounded-md bg-background p-3 font-mono text-sm whitespace-pre-wrap break-words">
                <code>
                  {transformed.output ? (
                    <JsonHighlight code={transformed.output} />
                  ) : (
                    <span className="text-muted-foreground">{outputPlaceholders[mode]}</span>
                  )}
                </code>
              </pre>
            </div>
          </div>
        </section>

        <AdBanner wide />

        <ContentSection title="What is JSON formatting?">
          <p>
            JSON (JavaScript Object Notation) is the default data format for web APIs, config files
            and logs. Machines happily read it as one long line, but people cannot. JSON formatting
            — also called pretty-printing or beautifying — re-indents that single line into a
            nested, readable structure so you can see which keys belong to which objects and where
            an array begins and ends.
          </p>
          <p>
            Formatting also acts as a validation step. A formatter has to parse the document before
            it can re-print it, so an unterminated string, a trailing comma or a missing brace
            surfaces immediately with the position where the parser gave up. That is usually faster
            than hunting for the problem by eye.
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
            It is also fast and free with no request limits, no account, and no interstitial ads
            over the editor. The tool area is deliberately kept clean; explanatory content lives
            below it, out of your way.
          </p>
          <p>
            Beyond pretty-printing, you get minify, a live validity check with line and column
            reporting, and both directions of string escaping in a single page, so you rarely need a
            second tab.
          </p>
        </ContentSection>

        <ContentSection title="Common JSON errors, decoded">
          <h3 className="text-base font-semibold text-foreground">
            Trailing commas and unquoted keys
          </h3>
          <p>
            A trailing comma after the last item in an object or array — easy to leave behind after
            deleting a field — is valid in JavaScript object literals but not in strict JSON, and is
            one of the most common validation failures for hand-edited config files. Unquoted keys
            and single-quoted strings are the other frequent source: a payload copy-pasted out of
            JavaScript source code — an object literal rather than a JSON document — fails strict
            validation for exactly this reason. <strong>Beautify</strong> and{" "}
            <strong>Minify</strong> now repair all three automatically: unquoted or single-quoted
            keys get double-quoted, single-quoted string values are re-quoted, trailing commas are
            dropped, {"//"} and {"/* */"} comments are stripped, and Python/JS-style{" "}
            <code>True</code>/<code>False</code>/<code>None</code>/<code>undefined</code> are mapped
            to their JSON equivalents — so something like <code>{"{email:george@mail.com}"}</code>{" "}
            becomes <code>{'{"email":"george@mail.com"}'}</code> without manual cleanup. The{" "}
            <strong>Valid JSON</strong> indicator next to the input still reports strict-JSON errors
            with the exact position as you type, since its job is to tell you whether the raw input
            is standards-compliant — independently of whichever mode is repairing it for output.
          </p>
          <h3 className="text-base font-semibold text-foreground">
            Converting a toString() tuple with Transform
          </h3>
          <p>
            <strong>Transform</strong> handles input that isn&apos;t JSON-shaped at all: a Java or
            Kotlin-style <code>toString()</code> tuple, such as{" "}
            <code>(amount=6.53,remember=false,reason=declined)</code>, gets converted into a proper
            JSON object — <code>{'{"amount":6.53,"remember":false,"reason":"declined"}'}</code> —
            with numbers, booleans and nulls inferred from the raw values.
          </p>
          <h3 className="text-base font-semibold text-foreground">
            Duplicate keys silently overwrite each other
          </h3>
          <p>
            Duplicate keys are a quieter issue because they don&apos;t fail validation at all — the
            JSON spec doesn&apos;t forbid them, and most parsers, including the browser&apos;s,
            silently keep the last occurrence and discard the earlier one. If a formatted document
            has fewer effective fields than you expect, scanning for an accidentally duplicated key
            is worth doing even though the formatter won&apos;t flag it as an error.
          </p>
          <h3 className="text-base font-semibold text-foreground">
            NaN, Infinity and undefined aren&apos;t valid JSON
          </h3>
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

        <ContentSection title="A free alternative to jsonformatter.org">
          <p>
            jsonformatter.org and similar sites (freeformatter.com, curiousconcept.com) do the same
            basic job, but two things set this apart: what happens to your data, and what happens
            when the JSON is broken. Nothing here is uploaded — beautify, minify, validate and
            stringify all run in your browser, so pasting a payload with real customer data or API
            keys never leaves your machine.
          </p>
          <p>
            And where most validators just point at the byte where parsing failed, the auto-repair
            here fixes the common breakages — trailing commas, single-quoted keys and values,
            unquoted keys, JS-style comments — so you get working JSON back instead of just an error
            message.
          </p>
        </ContentSection>

        <RelatedTools
          exclude="/json-formatter"
          related={["/json-csv-converter", "/json-compare", "/sql-formatter"]}
        />

        <AdBanner />

        <FaqSection
          title="JSON formatter FAQ"
          items={[
            {
              q: "Is this a free alternative to jsonformatter.org?",
              a: "Yes — formatting, minifying, validating and escaping JSON with no signup, and unlike many alternatives, everything runs client-side, so your JSON is never uploaded to a server. It also auto-repairs common invalid JSON (trailing commas, single quotes, unquoted keys) rather than only pointing out the error.",
            },
            {
              q: "Is my JSON sent to a server?",
              a: "No. Parsing and formatting happen in your browser with the native JSON engine (falling back to a local repair parser for invalid input). The text never leaves your device.",
            },
            {
              q: "My JSON has unquoted keys or single quotes — can it still be formatted?",
              a: 'Yes. Beautify and Minify automatically repair unquoted/single-quoted keys, single-quoted string values, trailing commas, // and /* */ comments, and Python-style True/False/None. The status message tells you when a repair happened, e.g. {email:george@mail.com} becomes {"email":"george@mail.com"}.',
            },
            {
              q: "Can it convert a (key=value, ...) tuple into JSON?",
              a: 'Yes — switch to Transform. It recognizes Java/Kotlin-style toString() output — a parenthesized, comma-separated list of key=value pairs, e.g. (amount=6.53,remember=false,reason=declined) — and converts it into a JSON object: {"amount":6.53,"remember":false,"reason":"declined"}. Numbers, booleans and nulls are inferred; everything else becomes a string.',
            },
            {
              q: "Why does the Valid JSON indicator say my JSON is invalid?",
              a: "It checks strict JSON compliance and reports the exact line and column where parsing stopped, live as you type. If the input is fixable, the message says so — switch to Beautify to auto-repair it.",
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
