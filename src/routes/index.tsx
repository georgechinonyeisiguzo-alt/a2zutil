import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Braces,
  Gamepad2,
  ShieldCheck,
  Zap,
  Smartphone,
  Wallet,
  Webhook,
  ArrowRight,
} from "lucide-react";
import { AdBanner, AdRailLayout } from "@/components/ads/AdSlot";
import { LatestBlogSection } from "@/components/blog/LatestBlogSection";
import { FEATURES } from "@/lib/feature-flags";
import { liveGames } from "@/lib/games/catalog";
import { tools } from "@/lib/tools-catalog";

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

const FEATURED_TOOLS = ["JSON Formatter", "SQL Formatter", "Webhook", "Temporary Email"];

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
  const play = FEATURES.play;
  const featuredTools = tools.filter((t) => FEATURED_TOOLS.includes(t.name));

  return (
    <AdRailLayout>
      <section className="relative overflow-hidden border-b border-border">
        <div className="grid-backdrop pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl px-4 py-20 text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 font-mono text-xs text-muted-foreground">
            <span className="size-2 rounded-full bg-primary" /> no signup · all in one place · free
          </p>
          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-bold sm:text-6xl">
            {play
              ? "Free online tools — and a game for the break."
              : "Free online tools — formatters, webhook testing, and more."}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
            a2zutil.dev is a fast, growing library of free online tools — formatters, converters,
            encoders and live testing utilities.
            {play ? " Now with Play: a game for the break, nothing to install." : ""}
          </p>

          <div
            className={`mx-auto mt-12 grid max-w-5xl gap-6 text-left ${play ? "md:grid-cols-2" : ""}`}
          >
            <Link
              to="/tools"
              className="card-surface group flex flex-col p-6 transition-colors hover:border-primary sm:p-8"
            >
              <div className="flex items-start justify-between">
                <span className="grid size-12 place-items-center rounded-xl bg-muted text-primary">
                  <Braces className="size-6" />
                </span>
                <span className="font-mono text-sm text-muted-foreground">/tools</span>
              </div>
              <h2 className="mt-8 text-3xl font-bold">Tools</h2>
              <p className="mt-3 text-muted-foreground">
                Formatters, converters, encoders and live testing utilities. Most run entirely in
                your browser.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {featuredTools.map((t) => (
                  <span
                    key={t.to}
                    className="rounded-md border border-border bg-background px-2.5 py-1 font-mono text-xs"
                  >
                    {t.name}
                  </span>
                ))}
                {tools.length > featuredTools.length ? (
                  <span className="rounded-md border border-border bg-background px-2.5 py-1 font-mono text-xs">
                    +{tools.length - featuredTools.length} more
                  </span>
                ) : null}
              </div>
              <span className="mt-auto inline-flex items-center gap-1.5 pt-8 font-medium text-primary">
                Browse {tools.length} tools
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>

            {play ? (
              <Link
                to="/play"
                className="card-surface group flex flex-col p-6 transition-colors hover:border-accent sm:p-8"
              >
                <div className="flex items-start justify-between">
                  <span className="grid size-12 place-items-center rounded-xl bg-muted text-accent">
                    <Gamepad2 className="size-6" />
                  </span>
                  <span className="flex items-center gap-2 font-mono text-sm text-muted-foreground">
                    <span className="rounded bg-accent px-1.5 py-0.5 text-xs font-bold text-accent-foreground">
                      new
                    </span>
                    /play
                  </span>
                </div>
                <h2 className="mt-8 text-3xl font-bold">Play</h2>
                <p className="mt-3 text-muted-foreground">
                  In-browser games for a break between tasks. No installs.
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {liveGames.map((g) => (
                    <span
                      key={g.slug}
                      className="rounded-md border border-border bg-background px-2.5 py-1 font-mono text-xs"
                    >
                      {g.name}
                    </span>
                  ))}
                </div>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-8 font-medium text-accent">
                  Start playing
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ) : null}
          </div>
        </div>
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
