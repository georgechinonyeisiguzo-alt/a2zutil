import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Braces,
  Database,
  Type,
  Webhook,
  ShieldCheck,
  Zap,
  Smartphone,
  Wallet,
  Clock,
  ArrowRight,
  ArrowLeft,
  AlignLeft,
  FileSpreadsheet,
  CreditCard,
  Mail,
  FormInput,
  Diff,
  Plug,
  Search,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AdBanner, AdRailLayout } from "@/components/ads/AdSlot";
import { LatestBlogSection } from "@/components/blog/LatestBlogSection";
import { isRouteEnabled } from "@/lib/feature-flags";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "a2zutil.dev — Free Developer Tools, No Signup" },
      {
        name: "description",
        content:
          "A free developer toolkit: JSON formatter, SQL formatter, string & ID utilities and a live webhook receiver. Runs in your browser, no account needed.",
      },
      { property: "og:title", content: "a2zutil.dev — Free Developer Tools, No Signup" },
      {
        property: "og:description",
        content:
          "Formatters, encoders and webhook testing in one fast, free, no-signup developer toolkit.",
      },
      { property: "og:url", content: "/" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  component: Home,
});

const allTools = [
  {
    to: "/json-formatter",
    icon: Braces,
    name: "JSON Formatter",
    desc: "Prettify, minify, validate, stringify and unescape JSON.",
  },
  {
    to: "/sql-formatter",
    icon: Database,
    name: "SQL Formatter",
    desc: "Indent messy queries with uppercase or lowercase keywords.",
  },
  {
    to: "/string-id-formatter",
    icon: Type,
    name: "String & ID Formatter",
    desc: "Case conversion, Base64, URL encoding and UUID v4 generation.",
  },
  {
    to: "/text-transform",
    icon: AlignLeft,
    name: "Text Transform",
    desc: "Lines to a delimited list and back, with trim, dedupe and sort.",
  },
  {
    to: "/json-csv-converter",
    icon: FileSpreadsheet,
    name: "JSON ↔ CSV Converter",
    desc: "Convert a JSON array of objects to CSV, or a CSV file back to JSON.",
  },
  {
    to: "/json-compare",
    icon: Diff,
    name: "JSON Compare",
    desc: "Diff two JSON documents and see every added, removed and changed value.",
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
    to: "/webhook-receiver",
    icon: Webhook,
    name: "Webhook Receiver",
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
    title: "100% free",
    body: "Every tool is free to use with no premium tiers.",
  },
  {
    icon: Zap,
    title: "Instant and private",
    body: "Most tools run locally in your browser — that data never leaves the page. The webhook receiver, temporary email and BIN checker are the exceptions, since each needs a network round trip to do its job.",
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

const faqs = [
  {
    q: "Is a2zutil.dev free?",
    a: "Yes. Every tool on a2zutil.dev is completely free with no usage limits or premium tier.",
  },
  {
    q: "Do I need to sign up?",
    a: "No. There are no accounts. Every tool works anonymously the moment the page loads.",
  },
  {
    q: "Is my data stored?",
    a: "The formatters run entirely in your browser — your input is never sent anywhere. The webhook receiver and temporary email inbox are exceptions: deliveries sent to your temporary URL or address are stored briefly so you can inspect them, then expire. The BIN checker is the other: it sends only the first 8 digits of a card number to a third-party lookup API, never the full number.",
  },
  {
    q: "Which tools are available?",
    a: "Today: a JSON formatter, a SQL formatter, a string & ID formatter, a text transform tool, a JSON ↔ CSV converter, a JSON compare tool, a BIN/IIN checker, a temporary email inbox, and a webhook receiver. More tools such as a JWT decoder and Unix timestamp converter are on the way.",
  },
  {
    q: "Does it work offline?",
    a: "Once the page has loaded, the formatter tools keep working without a network connection because all processing is local. The webhook receiver, temporary email inbox and BIN checker need a connection.",
  },
  {
    q: "Can I use a2zutil.dev at work?",
    a: "Yes. The formatters never transmit your input, which makes them safe for internal payloads and queries. Still avoid pasting live secrets anywhere, here included.",
  },
  {
    q: "Do you show ads or track me?",
    a: "There is no user tracking of tool inputs. Tool areas are kept free of clutter so the utilities stay fast.",
  },
  {
    q: "How do I request a tool?",
    a: "Tools are prioritised by what developers reach for most. Common requests like JWT decoding and timestamp conversion are already queued.",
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
            Free developer tools — formatters, webhook testing, and more.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
            a2zutil.dev is a fast, growing library of free developer tools — formatters, converters,
            encoders and live testing utilities — starting with JSON, SQL, string/ID tools and a
            webhook receiver, with new additions shipping regularly.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {isRouteEnabled("/json-formatter") ? (
              <Link
                to="/json-formatter"
                className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
              >
                Open JSON Formatter <ArrowRight className="size-4" />
              </Link>
            ) : null}
            {isRouteEnabled("/webhook-receiver") ? (
              <Link
                to="/webhook-receiver"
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
            A growing library of free developer tools
          </h2>
          <p>
            Most developer utilities live on scattered single-purpose sites, or in desktop apps that
            want an account before they will pretty-print a payload. a2zutil.dev takes the opposite
            approach: one fast, clean interface for the utilities developers reach for constantly —
            JSON formatting, SQL formatting, string and ID conversion, webhook testing, and steadily
            more beyond that. The catalog is built to keep expanding, from everyday text and
            encoding utilities to API and data-format tools, without ever asking for a signup or
            slowing the page down.
          </p>
          <p>
            Every formatter runs as pure client-side JavaScript. When you paste a JSON response from
            a staging API, a query pulled from a slow-query log, or a string you need re-cased or
            encoded, that text is processed entirely in your own browser and never uploaded. That
            matters whenever the payload you are debugging contains customer data, internal
            identifiers, or anything else you would not paste into a random website.
          </p>
          <p>
            The webhook receiver is the one networked tool in the toolkit: it hands you a temporary
            URL you can drop straight into any provider&apos;s webhook configuration — Stripe,
            GitHub, Shopify, your own service — and shows each delivery live, headers and body
            included. It is built for test events during integration and debugging work, and
            sessions expire automatically so nothing lingers.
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

      <section className="border-t border-border py-14">
        <div className="mx-auto max-w-3xl px-4">
          <h2 className="text-2xl font-semibold">Frequently asked questions</h2>
          <Accordion type="single" collapsible className="mt-4">
            {faqs.map((f) => (
              <AccordionItem key={f.q} value={f.q}>
                <AccordionTrigger className="text-left text-sm font-medium">{f.q}</AccordionTrigger>
                <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                  {f.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      <AdBanner wide />
    </AdRailLayout>
  );
}
