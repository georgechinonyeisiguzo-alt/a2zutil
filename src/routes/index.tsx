import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Braces,
  Database,
  Type,
  Binary,
  Link2,
  Fingerprint,
  Webhook,
  ShieldCheck,
  Zap,
  Smartphone,
  Wallet,
  Clock,
  ArrowRight,
  ArrowLeft,
  CreditCard,
  Mail,
  FormInput,
  Plug,
  Search,
  Replace,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AdBanner, AdRailLayout } from "@/components/ads/AdSlot";
import { LatestBlogSection } from "@/components/blog/LatestBlogSection";
import { isRouteEnabled } from "@/lib/feature-flags";

export const Route = createFileRoute("/")({
  head: ({ match }) => ({
    meta: [
      { title: "Free Online Developer Tools, No Signup — a2zutil.dev" },
      {
        name: "description",
        content:
          "A free toolkit: JSON formatter, SQL formatter, string & ID utilities and a live Webhook. Runs in your browser, no account needed.",
      },
      { property: "og:title", content: "a2zutil.dev — Free Online Tools, No Signup" },
      {
        property: "og:description",
        content: "Formatters, encoders and webhook testing in one fast, free, no-signup toolkit.",
      },
      { property: "og:url", content: match.context.origin },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: `${match.context.origin}/` }],
  }),
  component: Home,
});

const allTools = [
  {
    to: "/json-formatter",
    icon: Braces,
    name: "JSON Formatter",
    desc: "Pretty-print, minify and validate JSON, with auto-repair for common invalid JSON.",
  },
  {
    to: "/json-csv-converter",
    icon: Braces,
    name: "JSON to CSV",
    desc: "Convert a JSON array of objects to CSV, or paste CSV back to JSON.",
  },
  {
    to: "/json-compare",
    icon: Braces,
    name: "JSON Compare",
    desc: "Diff two JSON documents and see every added, removed and changed value.",
  },
  {
    to: "/sql-formatter",
    icon: Database,
    name: "SQL Formatter",
    desc: "Indent messy queries with uppercase or lowercase keywords.",
  },
  {
    to: "/case-converter",
    icon: Type,
    name: "Case Converter",
    desc: "camelCase, snake_case, kebab-case, PascalCase and more, all at once.",
  },
  {
    to: "/base64-encode-decode",
    icon: Binary,
    name: "Base64 Encoder / Decoder",
    desc: "Encode or decode Base64, including the URL-safe alphabet.",
  },
  {
    to: "/url-encoder-decoder",
    icon: Link2,
    name: "URL Encoder / Decoder",
    desc: "Percent-encode or decode a URL component.",
  },
  {
    to: "/uuid-generator",
    icon: Fingerprint,
    name: "UUID v4 Generator",
    desc: "Generate one or many cryptographically random UUID v4s.",
  },
  {
    to: "/text-transform",
    icon: Type,
    name: "Text Transform",
    desc: "Turn a list of lines into a delimited string, and back.",
  },
  {
    to: "/find-replace",
    icon: Replace,
    name: "Find & Replace",
    desc: "Regex, whole-word and case-sensitive search and replace, in place.",
  },
  {
    to: "/bin-checker",
    icon: CreditCard,
    name: "BIN Checker",
    desc: "Look up a card's issuer, network and country from its BIN/IIN.",
  },
  {
    to: "/temp-email",
    icon: Mail,
    name: "Temporary Email",
    desc: "Get a disposable address and watch incoming mail arrive live.",
  },
  {
    to: "/webhook",
    icon: Webhook,
    name: "Webhook",
    desc: "Get a temporary URL and inspect incoming requests live.",
  },
] as const;

const tools = allTools.filter((t) => isRouteEnabled(t.to));

const soon = [
  { icon: ShieldCheck, name: "JWT Decoder" },
  { icon: FormInput, name: "Dev Form Builder" },
  { icon: Plug, name: "WebSocket Tester" },
] as const;

const TOOLS_PER_PAGE = 9;
const SOON_PER_PAGE = 3;

const why = [
  {
    icon: ShieldCheck,
    title: "No sign-in required",
    body: "Open a tool and use it. No account, no email, no paywall prompt.",
  },
  {
    icon: Wallet,
    title: "Free to use",
    body: "Every tool here is free to use — no paywall, no credit card, no trial that expires.",
  },
  {
    icon: Zap,
    title: "Instant and private",
    body: "Most tools run locally in your browser — that data never leaves the page. The Webhook, temporary email and BIN checker are the exceptions, since each needs a network round trip to do its job.",
  },
  {
    icon: Smartphone,
    title: "Works on any device",
    body: "Responsive layouts for quick checks on phone, tablet or desktop.",
  },
  {
    icon: Webhook,
    title: "Live testing tools",
    body: "Get a temporary webhook URL or email address and watch real deliveries arrive live, no signup required.",
  },
];

function Home() {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredTools = useMemo(
    () =>
      tools.filter(
        (t) =>
          !normalizedQuery ||
          t.name.toLowerCase().includes(normalizedQuery) ||
          t.desc.toLowerCase().includes(normalizedQuery),
      ),
    [normalizedQuery],
  );

  const filteredSoon = useMemo(
    () => soon.filter((t) => !normalizedQuery || t.name.toLowerCase().includes(normalizedQuery)),
    [normalizedQuery],
  );

  const pageCount = Math.max(
    Math.ceil(filteredTools.length / TOOLS_PER_PAGE),
    Math.ceil(filteredSoon.length / SOON_PER_PAGE),
    1,
  );
  const currentPage = Math.min(page, pageCount);

  const visibleTools = filteredTools.slice(
    (currentPage - 1) * TOOLS_PER_PAGE,
    currentPage * TOOLS_PER_PAGE,
  );
  const visibleSoon = filteredSoon.slice(
    (currentPage - 1) * SOON_PER_PAGE,
    currentPage * SOON_PER_PAGE,
  );

  return (
    <AdRailLayout>
      <section className="relative overflow-hidden border-b border-border">
        <div className="grid-backdrop pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl px-4 py-20 text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 font-mono text-xs text-muted-foreground">
            <span className="size-2 rounded-full bg-primary" /> no signup · all in one place · free
          </p>
          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-bold sm:text-5xl">
            Free online tools — formatters, webhook testing, and more.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
            a2zutil.dev is a fast, growing library of free online tools — formatters, converters,
            encoders and live testing utilities — starting with JSON, SQL, string/ID tools and a
            Webhook, with new additions shipping regularly.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {isRouteEnabled("/json-formatter") ? (
              <Link
                to="/json-formatter"
                className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
              >
                Open JSON Tools <ArrowRight className="size-4" />
              </Link>
            ) : null}
            {isRouteEnabled("/webhook") ? (
              <Link
                to="/webhook"
                className="inline-flex h-10 items-center rounded-md border border-border bg-surface px-5 text-sm font-medium transition-colors hover:border-primary"
              >
                Test a webhook
              </Link>
            ) : null}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="text-2xl font-semibold">The toolkit</h2>
        <p className="mt-2 text-sm text-muted-foreground">Pick a tool and get straight to work.</p>

        <div className="relative mt-6 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search tools..."
            aria-label="Search tools"
            className="pl-9"
          />
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleTools.map((t) => (
            <Link
              key={t.to}
              to={t.to}
              className="card-surface group p-5 transition-colors hover:border-primary"
            >
              <span className="grid size-10 place-items-center rounded-lg bg-muted text-primary">
                <t.icon className="size-5" />
              </span>
              <p className="mt-4 font-semibold">{t.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">{t.desc}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm text-primary">
                Open{" "}
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
          {visibleSoon.map((t) => (
            <div key={t.name} className="card-surface p-5 opacity-60">
              <span className="grid size-10 place-items-center rounded-lg bg-muted text-muted-foreground">
                <t.icon className="size-5" />
              </span>
              <p className="mt-4 font-semibold">{t.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">Coming soon.</p>
            </div>
          ))}
        </div>

        {visibleTools.length === 0 && visibleSoon.length === 0 ? (
          <p className="mt-6 text-sm text-muted-foreground">No tools match &quot;{query}&quot;.</p>
        ) : null}

        {pageCount > 1 ? (
          <div className="mt-8 flex items-center justify-center gap-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={currentPage <= 1}
            >
              <ArrowLeft className="size-3.5" /> Previous
            </Button>
            <span className="text-sm text-muted-foreground">
              Page {currentPage} of {pageCount}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
              disabled={currentPage >= pageCount}
            >
              Next <ArrowRight className="size-3.5" />
            </Button>
          </div>
        ) : null}
      </section>

      <AdBanner wide />

      <section className="border-t border-border py-14">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-2xl font-semibold">Why a2zutil.dev</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {why.map((w) => (
              <div key={w.title} className="card-surface p-5">
                <w.icon className="size-5 text-accent" />
                <p className="mt-3 font-medium">{w.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{w.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <AdBanner wide />

      <LatestBlogSection />

      <AdBanner wide />

      <section className="border-t border-border py-14">
        <div className="mx-auto max-w-3xl space-y-4 px-4 text-sm leading-relaxed text-muted-foreground">
          <h2 className="text-2xl font-semibold text-foreground">
            A growing library of free online tools
          </h2>
          <p>
            Most of these utilities live on scattered single-purpose sites, or in desktop apps that
            want an account before they will pretty-print a payload. a2zutil.dev takes the opposite
            approach: one fast, clean interface for the utilities people reach for constantly — JSON
            formatting, SQL formatting, string and ID conversion, webhook testing, and steadily more
            beyond that. The catalog is built to keep expanding, from everyday text and encoding
            utilities to API and data-format tools, without ever asking for a signup or slowing the
            page down.
          </p>
          <p>
            Every formatter runs as pure client-side JavaScript. When you paste a JSON response from
            a staging API, a query pulled from a slow-query log, or a string you need re-cased or
            encoded, that text is processed entirely in your own browser and never uploaded. That
            matters whenever the payload you are debugging contains customer data, internal
            identifiers, or anything else you would not paste into a random website.
          </p>
          <p>
            The Webhook is the one networked tool in the toolkit: it hands you a temporary URL you
            can drop straight into any provider&apos;s webhook configuration — Stripe, GitHub,
            Shopify, your own service — and shows each delivery live, headers and body included. It
            is built for test events during integration and debugging work, and sessions expire
            automatically so nothing lingers.
          </p>
          <p>
            Everything on a2zutil.dev is free, anonymous, and built to outlast today&apos;s tool
            list. New formatters, converters and testing utilities get added regularly, so bookmark
            the tool you use most — or start from the homepage, which stays the fastest way to find
            whatever gets added next.
          </p>
        </div>
      </section>

      <AdBanner wide />

      <section className="border-t border-border py-10">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4">
          <div>
            <h2 className="text-xl font-semibold">Have questions?</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Pricing, accounts, data privacy and which tools are available — answered on one page.
            </p>
          </div>
          <Link
            to="/faq"
            className="inline-flex shrink-0 items-center gap-1 rounded-md border border-input bg-surface px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
          >
            See the FAQ <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      <AdBanner wide />
    </AdRailLayout>
  );
}
