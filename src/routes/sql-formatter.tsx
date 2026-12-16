import { createFileRoute, notFound } from "@tanstack/react-router";
import { useState } from "react";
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
import { formatSql, minifySql, type SqlCase } from "@/lib/sql-format";
import { AdBanner, AdRailLayout } from "@/components/ads/AdSlot";

export const Route = createFileRoute("/sql-formatter")({
  beforeLoad: () => {
    if (!FEATURES.sqlFormatter) throw notFound();
  },
  head: ({ match }) => ({
    meta: [
      { title: "Free Online SQL Formatter & Query Beautifier — a2zutil.dev" },
      {
        name: "description",
        content:
          "Free online SQL formatter: indent messy queries, choose uppercase or lowercase keywords, and minify SQL back to one line. Runs fully in your browser.",
      },
      { property: "og:title", content: "SQL Formatter & Query Beautifier — a2zutil.dev" },
      {
        property: "og:description",
        content:
          "Beautify and minify SQL queries with keyword casing options — free, private, no signup.",
      },
      { property: "og:url", content: `${match.context.origin}/sql-formatter` },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: `${match.context.origin}/sql-formatter` }],
  }),
  component: SqlFormatterPage,
});

const SAMPLE =
  "select u.id, u.email, count(o.id) as orders from users u left join orders o on o.user_id = u.id where u.created_at > '2024-01-01' and u.active = true group by u.id, u.email order by orders desc limit 20;";

function SqlFormatterPage() {
  const [input, setInput] = useState(SAMPLE);
  const [output, setOutput] = useState("");
  const [keywordCase, setKeywordCase] = useState<SqlCase>("upper");
  const [indent, setIndent] = useState(2);

  return (
    <AdRailLayout>
      <ToolHero
        title="SQL Formatter"
        tagline="Paste a raw or minified query and get readable, indented SQL with clause-per-line layout and your choice of keyword casing. Works with common SQL dialects."
      />

      <section className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={() => setOutput(formatSql(input, { keywordCase, indent }))}>
            Format
          </Button>
          <Button variant="secondary" onClick={() => setOutput(minifySql(input))}>
            Minify
          </Button>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <label htmlFor="kw">Keywords</label>
            <select
              id="kw"
              value={keywordCase}
              onChange={(e) => setKeywordCase(e.target.value as SqlCase)}
              className="h-8 rounded-md border border-input bg-surface px-2 text-sm text-foreground"
            >
              <option value="upper">UPPERCASE</option>
              <option value="lower">lowercase</option>
              <option value="preserve">Preserve</option>
            </select>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <label htmlFor="sqlindent">Indent</label>
            <select
              id="sqlindent"
              value={indent}
              onChange={(e) => setIndent(Number(e.target.value))}
              className="h-8 rounded-md border border-input bg-surface px-2 text-sm text-foreground"
            >
              <option value={2}>2 spaces</option>
              <option value={4}>4 spaces</option>
            </select>
          </div>
          <Button
            variant="ghost"
            onClick={() => {
              setInput("");
              setOutput("");
            }}
          >
            Clear
          </Button>
        </div>

        <HowToUse
          steps={[
            "Paste your SQL query into the left panel.",
            "Choose whether keywords should be uppercased, lowercased, or left as-is.",
            "Pick an indent width of two or four spaces.",
            <>
              Press <strong>Format</strong> to beautify, or <strong>Minify</strong> to collapse the
              query onto one line.
            </>,
            <>
              Press <strong>Copy</strong> to grab the result, or <strong>Clear</strong> to reset
              both panels.
            </>,
          ]}
        />

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="card-surface flex min-h-[22rem] flex-col p-3">
            <p className="px-1 pb-2 text-xs font-medium text-muted-foreground">Query</p>
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              spellCheck={false}
              placeholder="SELECT * FROM users WHERE …"
              className="min-h-[18rem] flex-1 resize-none min-[480px]:resize-y border-0 bg-transparent font-mono text-sm focus-visible:ring-0"
            />
          </div>
          <div className="card-surface flex min-h-[22rem] flex-col p-3">
            <div className="flex items-center justify-between gap-2 px-1 pb-2">
              <p className="text-xs font-medium text-muted-foreground">Formatted</p>
              <CopyButton value={output} />
            </div>
            <pre className="flex-1 overflow-auto rounded-md bg-background p-3 font-mono text-sm whitespace-pre-wrap break-words">
              <code>
                {output ? (
                  output
                ) : (
                  <span className="text-muted-foreground">
                    Click Format or Minify to see the result here.
                  </span>
                )}
              </code>
            </pre>
          </div>
        </div>
      </section>

      <AdBanner wide />

      <ContentSection title="What is SQL formatting?">
        <p>
          SQL formatting rewrites a query&apos;s whitespace so its structure becomes visible. Each
          major clause — SELECT, FROM, JOIN, WHERE, GROUP BY, ORDER BY — starts on its own line, the
          expressions beneath it are indented, and boolean conditions line up underneath the clause
          they belong to. The query itself is unchanged; only the layout differs.
        </p>
        <p>
          This matters most for queries you did not write: an ORM-generated statement pulled from a
          slow-query log, a one-line query copied out of application code, or a report someone
          emailed you. Reading a 400-character single line to find the join condition is slow and
          error-prone. Formatted, the same query can be scanned in seconds.
        </p>
        <p>
          Keyword casing is the other half of readability. Most teams standardise on uppercase
          keywords with lowercase identifiers so the language and your schema are visually distinct.
          This tool lets you apply either convention, or leave casing exactly as you typed it.
        </p>
      </ContentSection>

      <ContentSection title="Why use this SQL formatter">
        <p>
          It is fully client-side. Queries often contain table names, column names and literal
          values that reveal a lot about a production system, so the safest formatter is one that
          never transmits the query at all. Nothing you paste here leaves your browser.
        </p>
        <p>
          It is dialect-agnostic by design. Rather than parsing to a specific dialect&apos;s
          grammar, it works on a token level, so Postgres, MySQL, SQLite, SQL Server and BigQuery
          queries all format sensibly — including comments and string literals, which are left
          untouched (see the quoting note below for one SQL Server-specific exception).
        </p>
        <p>
          And it stays out of your way: no account, no query size cap, no ads crowding the editor.
        </p>
      </ContentSection>

      <ContentSection title="What formatting does and doesn't touch">
        <h3 className="text-base font-semibold text-foreground">
          Comments and string literals stay untouched
        </h3>
        <p>
          Comments and string literals are left exactly as written — a token-level formatter that
          reflowed the contents of a string literal (say, one containing the word{" "}
          <code>SELECT</code>) would silently corrupt the query, so both are treated as opaque and
          passed through untouched no matter what whitespace or keywords they contain internally.
        </p>
        <h3 className="text-base font-semibold text-foreground">
          CTEs, UNIONs and window functions
        </h3>
        <p>
          Multi-line constructs get sensible defaults without needing to be told about them
          specifically. A query with a CTE indents the parenthesized <code>SELECT</code> inside{" "}
          <code>WITH name AS (...)</code> one level deeper than the line that opens it, and a
          multi-branch <code>UNION</code> or <code>UNION ALL</code> puts each branch on its own line
          at the same indent so the columns line up for comparison. Window functions and their{" "}
          <code>OVER (...)</code> clauses aren&apos;t given special line-breaking yet — they format
          on one line, which stays readable for a short <code>PARTITION BY</code> but is worth
          reviewing by eye once the clause gets long.
        </p>
        <h3 className="text-base font-semibold text-foreground">
          Dialect-specific quoting (including SQL Server brackets)
        </h3>
        <p>
          Because formatting works at the token level instead of parsing a specific dialect&apos;s
          full grammar, single-, double- and backtick-quoted strings and identifiers — covering
          Postgres and MySQL quoting — are treated as opaque and preserved exactly as written, so
          the same formatter works sensibly across dialects without picking one upfront. SQL
          Server&apos;s <code>[bracketed]</code> identifiers aren&apos;t recognized as quoted text
          the same way, so double-check a bracket-heavy SQL Server query&apos;s output before
          relying on it.
        </p>
      </ContentSection>

      <RelatedTools
        exclude="/sql-formatter"
        related={["/json-formatter", "/find-replace", "/case-converter"]}
      />

      <AdBanner />

      <FaqSection
        title="SQL formatter FAQ"
        items={[
          {
            q: "Is my query sent to a server?",
            a: "No. Formatting happens locally in your browser, so table names, column names and literals never leave your device.",
          },
          {
            q: "Which SQL dialects are supported?",
            a: "The formatter is dialect-agnostic and works on tokens rather than a dialect grammar, so Postgres, MySQL, SQLite, SQL Server, Oracle and BigQuery queries all format well.",
          },
          {
            q: "Does formatting change what the query does?",
            a: "No. Only whitespace and, if you choose, keyword capitalisation change. String literals, single/double/backtick-quoted identifiers and comments are preserved verbatim. SQL Server's [bracketed] identifiers aren't recognized as quoted text the same way, so review a bracket-heavy query's output before relying on it.",
          },
          {
            q: "Can it format multiple statements at once?",
            a: "Yes. Statements separated by semicolons are each formatted and kept in order.",
          },
          {
            q: "Does it format window functions specially?",
            a: "Not yet — an OVER (...) clause formats on one line rather than breaking PARTITION BY and ORDER BY onto their own lines. Short window clauses stay readable; long ones are worth reviewing by eye.",
          },
          {
            q: "Does it validate my SQL?",
            a: "No. It is a formatter, not a parser or linter — an invalid query will still be re-indented rather than rejected.",
          },
          {
            q: "What happens to my comments?",
            a: "Line comments starting with -- are preserved on their own line at the current indent level.",
          },
          {
            q: "Why are AND and OR indented under WHERE?",
            a: "Putting each boolean condition on its own indented line makes it obvious which conditions belong to the same clause, especially in long filters.",
          },
          {
            q: "Is there a size limit?",
            a: "No hard limit. Very large scripts are formatted in the browser, so extremely long input may take a moment.",
          },
        ]}
      />

      <AdBanner />
    </AdRailLayout>
  );
}
