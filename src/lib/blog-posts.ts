import {
  Braces,
  Database,
  Fingerprint,
  GitPullRequest,
  ShieldCheck,
  Type,
  Webhook,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

/**
 * "external" is reserved for curated links to posts elsewhere on the web —
 * the "around the internet" half of the blog section's title. None are
 * populated yet since it isn't safe to fabricate third-party article URLs;
 * add real ones here (with `externalUrl`) when there are some to link to.
 */
export type BlogSource = "a2zutil" | "external";

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  publishedAt: string;
  readingTime: string;
  icon: LucideIcon;
  source: BlogSource;
  externalUrl?: string;
  body?: string[];
}

export const blogPosts: BlogPost[] = [
  {
    slug: "dont-break-prod-training-game",
    title: "What We're Building Next: dont-break-prod",
    excerpt:
      "A PR-review training game for payments engineers — read the contract, read the code, decide if it's safe to ship.",
    category: "Product",
    publishedAt: "2026-08-05",
    readingTime: "2 min read",
    icon: GitPullRequest,
    source: "a2zutil",
    body: [
      "Most payment outages don't start with bad code — they start with a reviewer who approved a PR without catching what the contract actually required. dont-break-prod is a side project built around that gap: you're handed a contract and a chunk of agent-written code, and you have to decide SHIP IT or DON'T SHIP before the PR goes out.",
      "Get it wrong and an animated, Slack-style incident feed plays out the outage in real time — pages firing, threads spiraling — so the cost of a bad call is something you watch happen instead of an abstract warning. Get it right and it moves into a library of scenarios ranked by difficulty, with a leaderboard for teams that want to compare judgment, not just trivia.",
      "It's a separate app from the tools here, but it comes from the same instinct: build the smallest thing that makes a real skill visible fast, without a heavyweight onboarding flow standing between someone and the point of the tool.",
    ],
  },
  {
    slug: "debugging-messy-json-faster",
    title: "5 Habits for Debugging Messy JSON Payloads Faster",
    excerpt:
      "The difference between a two-minute payload review and a twenty-minute one usually comes down to a few small habits.",
    category: "Guides",
    publishedAt: "2026-07-28",
    readingTime: "4 min read",
    icon: Braces,
    source: "a2zutil",
    body: [
      "Most JSON debugging time isn't spent understanding the data — it's spent fighting the formatting. A response logged as one unbroken line, escaped quotes from a proxy that double-encoded the body, or a diff against yesterday's payload that's unreadable because the key order changed. None of that is really about the bug you're chasing.",
      "The first habit worth building is pretty-printing before you read, not while you read. Skimming minified JSON to find a nesting level is slower than your eyes think it is. Reformat first, then scan.",
      "The second is unescaping before comparing two payloads. A string that's been through `JSON.stringify` twice — common when a webhook body gets logged as a string field inside another JSON object — looks like noise until it's unescaped once.",
      "The third is validating structure separately from validating values. A parse error and a wrong value produce the same instinct — stare harder at the payload — but they need different fixes. Confirm it parses first, then worry about whether the values are right.",
      "The last two are smaller: minify before pasting into a bug report so reviewers aren't scrolling past whitespace, and keep a scratch tab open for exactly this — the JSON Formatter here does pretty-print, minify, validate and unescape without sending the payload anywhere, which matters when the response you're debugging has real customer data in it.",
    ],
  },
  {
    slug: "sql-formatting-conventions-for-code-review",
    title: "SQL Formatting Conventions That Make Code Review Easier",
    excerpt:
      "A query that's easy to review is one where the diff shows the actual change, not a reflow of every line around it.",
    category: "Guides",
    publishedAt: "2026-07-21",
    readingTime: "3 min read",
    icon: Database,
    source: "a2zutil",
    body: [
      "SQL doesn't get the same formatting discipline as application code. There's no equivalent of Prettier running on every commit, so queries drift toward whatever shape the last person who touched them left it in — inconsistent keyword casing, inconsistent indentation, joins that wrap differently from file to file.",
      "The convention worth adopting first is picking one keyword case for the whole codebase and sticking to it. It doesn't matter much whether it's uppercase `SELECT` or lowercase `select` — what matters is that a reviewer's eye doesn't have to re-parse casing on every query to find the actual logic.",
      "The second is consistent indentation on joins and conditions, so a query with four joins reads as four aligned lines instead of a wall of text. This is the single biggest readability lever for anything beyond a trivial query.",
      "The third, and the one people skip most, is reformatting a query in its own commit when you're about to make a substantive change to it. A diff that mixes formatting and logic changes is much harder to review than two diffs, even though it's more commits.",
    ],
  },
  {
    slug: "testing-webhooks-locally-without-exposing-your-machine",
    title: "Testing Webhooks Locally Without Exposing Your Machine",
    excerpt:
      "You don't need to punch a hole in your firewall to see what a provider actually sends before your endpoint touches it.",
    category: "Webhooks",
    publishedAt: "2026-07-14",
    readingTime: "4 min read",
    icon: Webhook,
    source: "a2zutil",
    body: [
      "Every webhook integration starts the same way: you paste a URL into a provider's dashboard and hope your endpoint handles whatever they send. The problem is that most of the debugging you need to do — checking headers, confirming the signature format, seeing what a retry looks like — has nothing to do with your endpoint code yet. You just need to see the request.",
      "Pointing the provider straight at a local dev server means either tunneling traffic in (a separate tool, another thing that can go stale) or deploying half-finished handler code just to find out what shape the payload is. Neither is really about testing your integration logic.",
      "A temporary inspection URL solves the first half of that problem on its own: give the provider a URL that just shows you every request as it lands — method, headers, body, timing — and you can confirm the provider's behavior before your handler exists at all. Once you know the shape of what's coming, writing the actual handler is the easy part.",
      "That's what the webhook receiver here is for: a temporary URL, live delivery inspection, and a session that expires automatically so nothing lingers after the integration is done. Nothing about it requires an account, and secrets like Authorization headers get redacted on arrival.",
    ],
  },
  {
    slug: "uuid-v4-vs-nanoid",
    title: "UUID v4 vs Nanoid: Picking the Right ID Format",
    excerpt:
      "The right ID format depends less on randomness quality and more on where the ID ends up — a URL, a database index, or a log line.",
    category: "Guides",
    publishedAt: "2026-07-07",
    readingTime: "3 min read",
    icon: Fingerprint,
    source: "a2zutil",
    body: [
      "UUID v4 is the default most people reach for, and it's a fine default: 122 bits of randomness, a format every database and language understands natively, and collision odds low enough to not think about. The cost is length — 36 characters, mostly hyphens and hex — which is annoying in a URL or a support ticket someone has to read aloud.",
      "Nanoid trades some of that for compactness: a shorter, URL-safe string with a configurable alphabet and length, at the cost of not being a format databases treat specially. That's the real tradeoff — not security, but whether the ID needs to be a first-class type in your schema or just an opaque token.",
      "A practical rule: reach for UUID v4 for anything that's a primary key or gets stored in a UUID-typed column, and reach for a shorter random ID for anything user-facing — short links, invite codes, session tokens shown in a URL. Optimize for what a human or a URL bar has to deal with, not for entropy you don't need.",
    ],
  },
  {
    slug: "field-guide-to-case-conversion",
    title: "A Field Guide to Case Conversion: camelCase, snake_case, kebab-case",
    excerpt:
      "Every case style exists because some system it talks to enforces it — knowing which is which saves a round trip to Stack Overflow.",
    category: "Guides",
    publishedAt: "2026-06-30",
    readingTime: "3 min read",
    icon: Type,
    source: "a2zutil",
    body: [
      "camelCase shows up wherever JavaScript conventions rule: JSON API responses, JS/TS variable names, most frontend config. snake_case shows up wherever Python or SQL conventions rule: database columns, Python variables, a lot of REST API bodies written by backend teams that lead with Python or Ruby.",
      "kebab-case is mostly a URL and CSS convention — file names, route segments, CSS class names, HTML attributes — because hyphens are safe in places underscores and camelCasing sometimes aren't. PascalCase is reserved for types, classes and components across nearly every language.",
      "The friction shows up at the boundary between two systems that pick differently — a Python backend returning snake_case fields into a JavaScript frontend that wants camelCase, or a database column name that needs to become a URL slug. That's the exact conversion the String & ID Formatter here handles, along with Base64 and URL encoding for the adjacent problem of getting a string safely into a header or query string.",
    ],
  },
  {
    slug: "why-we-dont-ask-for-an-account",
    title: "Why We Don't Ask for an Account",
    excerpt:
      "An account is a cost to us and a cost to you — we'd rather earn the visit back than lock the tool behind a login.",
    category: "Product",
    publishedAt: "2026-06-23",
    readingTime: "2 min read",
    icon: ShieldCheck,
    source: "a2zutil",
    body: [
      "The tools on a2zutil.dev exist to solve a two-minute problem: format this JSON, indent this query, convert this string. An account gate adds friction to exactly the wrong moment — right when someone just wants the tool to work.",
      "It's also a real cost on our side. Accounts mean auth, password resets, session storage for people who aren't doing anything that needs to persist, and a database of emails to secure. None of that makes the formatters format better.",
      "The one place state genuinely helps — the webhook receiver, which needs a URL to exist for longer than a single request — gets a temporary session instead of an account: no signup, and it expires on its own. That's the pattern going forward: add state only where the tool needs it, and let it expire rather than asking anyone to register for it.",
    ],
  },
];

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return blogPosts.find((post) => post.slug === slug);
}

export function getLatestBlogPosts(count = 3): BlogPost[] {
  return [...blogPosts]
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    .slice(0, count);
}
