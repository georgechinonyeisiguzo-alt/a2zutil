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
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "devbench — Free Developer Tools, No Signup" },
      {
        name: "description",
        content:
          "A free developer toolkit: JSON formatter, SQL formatter, string & ID utilities and a live webhook receiver. Runs in your browser, no account needed.",
      },
      { property: "og:title", content: "devbench — Free Developer Tools, No Signup" },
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

const tools = [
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
    to: "/webhook-receiver",
    icon: Webhook,
    name: "Webhook Receiver",
    desc: "Get a temporary URL and inspect incoming requests live.",
  },
] as const;

const soon = [
  { icon: ShieldCheck, name: "JWT Decoder" },
  { icon: Clock, name: "Unix Timestamp Converter" },
] as const;

const why = [
  { icon: ShieldCheck, title: "No sign-in required", body: "Open a tool and use it. No account, no email, no paywall prompt." },
  { icon: Wallet, title: "100% free", body: "Every tool is free to use with no request limits or premium tiers." },
  { icon: Zap, title: "Instant and private", body: "Formatters run locally in your browser, so your data never leaves the page." },
  { icon: Smartphone, title: "Works on any device", body: "Responsive layouts for quick checks on phone, tablet or desktop." },
];

const faqs = [
  { q: "Is devbench free?", a: "Yes. Every tool on devbench is completely free with no usage limits or premium tier." },
  { q: "Do I need to sign up?", a: "No. There are no accounts. Every tool works anonymously the moment the page loads." },
  { q: "Is my data stored?", a: "The formatters run entirely in your browser — your input is never sent anywhere. The webhook receiver is the one exception: requests sent to your temporary URL are stored briefly so you can inspect them, then expire." },
  { q: "Which tools are available?", a: "Today: a JSON formatter, a SQL formatter, a string & ID formatter, and a webhook receiver. More tools such as a JWT decoder and Unix timestamp converter are on the way." },
  { q: "Does it work offline?", a: "Once the page has loaded, the formatter tools keep working without a network connection because all processing is local. The webhook receiver needs a connection." },
  { q: "Can I use devbench at work?", a: "Yes. The formatters never transmit your input, which makes them safe for internal payloads and queries. Still avoid pasting live secrets anywhere, here included." },
  { q: "Do you show ads or track me?", a: "There is no user tracking of tool inputs. Tool areas are kept free of clutter so the utilities stay fast." },
  { q: "How do I request a tool?", a: "Tools are prioritised by what developers reach for most. Common requests like JWT decoding and timestamp conversion are already queued." },
];

function Home() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border">
        <div className="grid-backdrop pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl px-4 py-20 text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 font-mono text-xs text-muted-foreground">
            <span className="size-2 rounded-full bg-primary" /> no signup · no limits
          </p>
          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-bold sm:text-5xl">
            Free developer tools — formatters, webhook testing, and more.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
            devbench is a fast, no-nonsense toolkit for the small jobs that interrupt your day:
            cleaning up JSON, untangling a query, converting a string, or watching a webhook land.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/json-formatter"
              className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              Open JSON Formatter <ArrowRight className="size-4" />
            </Link>
            <Link
              to="/webhook-receiver"
              className="inline-flex h-10 items-center rounded-md border border-border bg-surface px-5 text-sm font-medium transition-colors hover:border-primary"
            >
              Test a webhook
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="text-2xl font-semibold">The toolkit</h2>
        <p className="mt-2 text-sm text-muted-foreground">Pick a tool and get straight to work.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((t) => (
            <Link key={t.to} to={t.to} className="card-surface group p-5 transition-colors hover:border-primary">
              <span className="grid size-10 place-items-center rounded-lg bg-muted text-primary">
                <t.icon className="size-5" />
              </span>
              <p className="mt-4 font-semibold">{t.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">{t.desc}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm text-primary">
                Open <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
          {soon.map((t) => (
            <div key={t.name} className="card-surface p-5 opacity-60">
              <span className="grid size-10 place-items-center rounded-lg bg-muted text-muted-foreground">
                <t.icon className="size-5" />
              </span>
              <p className="mt-4 font-semibold">{t.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">Coming soon.</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-border py-14">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-2xl font-semibold">Why devbench</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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

      <section className="border-t border-border py-14">
        <div className="mx-auto max-w-3xl space-y-4 px-4 text-sm leading-relaxed text-muted-foreground">
          <h2 className="text-2xl font-semibold text-foreground">A toolkit for the small jobs</h2>
          <p>
            Most developer utilities are single-purpose sites buried in ads, or desktop apps that
            want an account before they will pretty-print a payload. devbench collects the handful
            of utilities you actually reach for during a normal workday and puts them behind one
            clean, fast interface that loads instantly on any device.
          </p>
          <p>
            The formatters are pure client-side JavaScript. When you paste a JSON response from a
            staging API or a query pulled out of a slow-query log, that text is processed by your own
            browser and never uploaded. That matters when the payload you are debugging contains
            customer data, internal identifiers, or anything else you would not paste into a random
            website.
          </p>
          <p>
            The webhook receiver is the one networked tool: it hands you a temporary URL you can drop
            into any provider&apos;s webhook configuration — Stripe, Flutterwave, GitHub, your own
            service — and shows each delivery as it arrives, headers and body included. It is meant
            for test events during integration work, and sessions expire on their own.
          </p>
          <p>
            Everything here is free and anonymous. Bookmark the tool you use most, or start from this
            page and jump wherever you need to go.
          </p>
        </div>
      </section>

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
    </>
  );
}
