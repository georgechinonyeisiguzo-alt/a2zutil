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
  /** Set true to pull a post from listings, the sitemap and its own URL (404s) without deleting it. */
  hidden?: boolean;
}

export const blogPosts: BlogPost[] = [
  {
    slug: "debugging-messy-json-faster",
    title: "5 Habits for Debugging Messy JSON Payloads Faster",
    excerpt:
      "The difference between a two-minute payload review and a twenty-minute one usually comes down to a few small habits.",
    category: "Guides",
    publishedAt: "2026-07-28",
    readingTime: "5 min read",
    icon: Braces,
    source: "a2zutil",
    body: [
      "Most JSON debugging time isn't spent understanding the data — it's spent fighting the formatting. A response logged as one unbroken line, escaped quotes from a proxy that double-encoded the body, or a diff against yesterday's payload that's unreadable because the key order changed. None of that is really about the bug you're chasing, but it's where the clock actually goes.",
      "The first habit worth building is pretty-printing before you read, not while you read. Skimming minified JSON to find a nesting level is slower than your eyes think it is — you end up counting braces instead of reading data. Reformat first, then scan. It sounds obvious, but under time pressure it's the first step people skip, and it's the one that costs the most.",
      "This matters more the deeper the payload nests. A flat object with six keys is readable minified. An object three or four levels deep, with arrays of objects at each level, is not — your eye loses track of which closing brace belongs to which opening one, and you start scrolling sideways instead of down. Indentation is what turns that structure back into something spatial, which is the only way most people actually parse nesting.",
      "The second habit is unescaping before comparing two payloads. A string that's been through `JSON.stringify` twice — common when a webhook body gets logged as a string field inside another JSON object, or when a proxy re-serializes a request on its way through — looks like noise until it's unescaped once. Every quote turns into `\\\"`, every backslash doubles, and a payload that would otherwise diff cleanly turns into a wall of escape characters that makes even a one-character change invisible.",
      "A related trap: two payloads that render identically to the eye but fail a byte-for-byte diff, because the keys arrived in a different order. This happens constantly with hand-typed test fixtures versus live API responses — same data, different key order, and now your diff tool is flagging the whole object as changed. Reformatting both through the same pretty-printer before comparing — so key order and spacing are normalized the same way — turns that false positive back into the one real field that changed.",
      "The third habit is validating structure separately from validating values. A parse error and a wrong value produce the same instinct — stare harder at the payload — but they need different fixes. `Cannot read properties of undefined` almost always means the shape isn't what your code expects, not that a specific field is wrong; confirm the payload actually parses and has the keys you think it has before you spend time reasoning about whether a value looks right.",
      "This is also where strict versus lenient parsing bites people. A config file or a hand-edited fixture with a trailing comma, a comment, or single-quoted strings will parse fine in a JavaScript object literal but fail a strict JSON parser outright — and the error message points at a comma, not at the actual mistake. Running it through a real JSON validator first tells you immediately whether you're debugging a data problem or a syntax problem, instead of assuming it's the former.",
      "A quieter version of the same issue is invisible characters — a payload pasted out of Slack, a PDF, or a rich-text email that carries smart quotes or a leading byte-order-mark character. It looks completely normal on screen and fails to parse anyway, which reads like a bug in your code until you validate the raw text and see exactly where it breaks. Without that step, the instinct is to retype the whole payload from scratch, which fixes it by accident without ever explaining what was wrong.",
      "Large arrays deserve their own habit: when you're comparing two payloads that each contain an array of a few hundred objects, don't diff the arrays directly — sort them by a stable key first (an ID, a timestamp) if the API doesn't guarantee ordering. Two responses can contain the exact same records in a different order because the backend changed an internal sort, and a raw diff will show that as hundreds of changed lines instead of zero. This looks like a regression during code review and is actually nothing; five minutes tracking down why produces no bug at the end of it, which is the most frustrating outcome debugging has to offer.",
      "It's also worth validating against a JSON Schema when you're debugging an integration you don't control, rather than eyeballing the shape by hand. A provider's API can silently start returning `null` for a field that used to always be a string, or add a field your code doesn't expect, and a schema check surfaces that in one pass instead of you noticing it three bugs later when something downstream throws on a type it didn't expect. This is especially worth doing before assuming your own code introduced a regression — sometimes the payload changed shape upstream and nothing on your side moved at all.",
      "Streaming and line-delimited JSON (NDJSON) introduce a different failure mode worth knowing by sight: a log file or an event stream where each line is its own valid JSON object, but the file as a whole is not valid JSON. Pasting the whole file into a standard JSON validator will fail every time, which looks like corrupted data until you realize the format was never meant to be parsed as one document — each line needs validating on its own. Recognizing that shape immediately saves the false alarm of thinking an entire log export is broken.",
      "The last two habits are smaller but add up: minify before pasting into a bug report or a Slack thread so reviewers aren't scrolling past whitespace to find the one field that matters, and keep a scratch tab open for exactly this. The JSON Formatter here does pretty-print, minify, validate and unescape without sending the payload anywhere — which matters more than it sounds like when the response you're debugging has a real customer's data sitting in it, and pasting it into a random online formatter isn't actually an option.",
    ],
  },
  {
    slug: "sql-formatting-conventions-for-code-review",
    title: "SQL Formatting Conventions That Make Code Review Easier",
    excerpt:
      "A query that's easy to review is one where the diff shows the actual change, not a reflow of every line around it.",
    category: "Guides",
    publishedAt: "2026-07-21",
    readingTime: "5 min read",
    icon: Database,
    source: "a2zutil",
    body: [
      "SQL doesn't get the same formatting discipline as application code. There's no equivalent of Prettier running on every commit for most teams, so queries drift toward whatever shape the last person who touched them left it in — inconsistent keyword casing, inconsistent indentation, joins that wrap differently from file to file, sometimes within the same migration. Nobody decided this was fine; it's just what happens when formatting is nobody's job.",
      "The convention worth adopting first is picking one keyword case for the whole codebase and sticking to it. It doesn't matter much whether it's uppercase `SELECT` or lowercase `select` — what matters is that a reviewer's eye doesn't have to re-parse casing on every query to find the actual logic. Mixed casing within a single file is the worst version of this: it reads as if two people wrote the query without talking to each other, because usually they did.",
      "The second is consistent indentation on joins and conditions, so a query with four joins reads as four aligned lines instead of a wall of text. Put each join on its own line, indent its `ON` clause underneath it, and keep the join type (`LEFT JOIN`, `INNER JOIN`) visually aligned down the left edge. This is the single biggest readability lever for anything beyond a trivial query — a five-join query formatted this way is scannable in seconds; the same query on one wrapped line is not.",
      "The same logic applies inside a `WHERE` clause once it has more than one or two conditions. Stack conditions one per line with the boolean operator leading the next line, not trailing the previous one — `AND status = 'active'` reads better starting a new line than hanging off the end of the line above it, because a reviewer scanning down the left edge sees every condition at a glance instead of hunting for `AND`s buried mid-line.",
      "Subqueries and CTEs deserve their own convention: indent a subquery's body one level deeper than the line that opens it, and for a query with more than one CTE, give each one a full blank line of separation with a comment naming what it's for. A query with three unlabeled CTEs stacked on top of each other reads like a maze; the same query with `-- active users in the last 30 days` above each one tells a reviewer what to expect before they read the SQL itself.",
      "Column lists are the other place formatting either helps or actively hides bugs. Aligning column names one-per-line in a wide `SELECT` makes it trivial to spot a duplicate column, a missing alias, or a column pulled from the wrong table — all things that are nearly invisible in a single dense line. It's also where `SELECT *` causes the most damage in review: a diff on a wildcard select can't show a reviewer which columns actually changed, because none are named.",
      "Window functions are worth a convention of their own, because a poorly formatted `OVER` clause is one of the least readable constructs in SQL. Break `PARTITION BY` and `ORDER BY` onto their own indented lines inside the `OVER (...)` block rather than cramming them onto one line with the function call — `ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC)` reads fine short, but the moment there are two partition columns and a frame clause, a single line stops being reviewable and needs the same one-clause-per-line treatment as a join.",
      "`UNION` and `UNION ALL` queries benefit from a rule that's easy to state and easy to skip: format each branch of the union identically, with the same column order and the same alias names, even when the underlying tables don't share a naming convention. A reviewer scanning a three-way union should be able to compare column N in each branch by looking straight down, not by re-reading each `SELECT` list to line them up mentally first.",
      "Dialect differences are a smaller trap but a real one for teams working across engines — Postgres, MySQL and Snowflake disagree on identifier quoting (double quotes versus backticks), on whether identifiers are case-sensitive by default, and on trailing-comma tolerance in a column list. A formatting convention that assumes one dialect's rules can silently produce SQL that's merely stylistic in one engine and a syntax error in another, so it's worth confirming a shared convention actually matches the engine a query will run against, not just the engine a formatter defaults to.",
      "The third habit, and the one people skip most, is reformatting a query in its own commit when you're about to make a substantive change to it. A diff that mixes formatting and logic changes is much harder to review than two diffs, even though it's more commits — a reviewer can't tell at a glance whether a changed line is a real behavior change or just re-indentation, so they end up re-reading the whole query to be sure. Splitting the two means the logic-change diff is exactly as long as the logic change.",
      "None of this requires a team-wide tooling rollout to start. Reformatting a query before you paste it into a PR description, a runbook, or a code review comment is a one-person habit that pays off immediately, and it's the exact job the SQL Formatter here does — consistent casing, consistent join and condition indentation, entirely in your browser, so the query in front of a reviewer looks like it was written on purpose.",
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
      "Every webhook integration starts the same way: you paste a URL into a provider's dashboard and hope your endpoint handles whatever they send. The problem is that most of the debugging you need to do first — checking headers, confirming the signature format, seeing what a retry looks like — has nothing to do with your endpoint code yet. You just need to see the request before you can write anything that handles it correctly.",
      "Pointing the provider straight at a local dev server means either tunneling traffic in (a separate tool, another thing that can go stale, another process to keep running in a terminal tab) or deploying half-finished handler code to a real environment just to find out what shape the payload is. Neither is really about testing your integration logic — both are just plumbing you have to stand up before you can see a single request.",
      "A temporary inspection URL solves the first half of that problem on its own: give the provider a URL that just shows you every request as it lands — method, headers, body, timing — and you can confirm the provider's actual behavior before your handler exists at all. Once you know the shape of what's coming, writing the handler is the easy part; most of the uncertainty in a new integration lives in the gap between the provider's docs and what they actually send.",
      "Signature verification is the case where this matters most. Almost every provider signs its payloads with an HMAC header so you can confirm a request really came from them, and almost every integration bug in the first hour is a signature that doesn't verify — usually because the raw request body got re-serialized somewhere in the framework before your verification code saw it, which changes the bytes the signature was computed over. Seeing the exact header name, the exact raw body, and the exact timestamp the provider sent lets you reproduce the signature calculation by hand before you trust any framework middleware to do it for you.",
      "Retries are the other thing you can't learn from documentation alone. Most providers retry a failed delivery on a backoff schedule, and some retry with the identical payload and idempotency key, while others regenerate one. Watching two or three retries land — same event, same or different key, same or different timestamp — tells you exactly what your handler needs to dedupe on, instead of guessing from a paragraph in a docs page that may be out of date.",
      'Header casing and encoding are a smaller but real source of bugs: some providers send `X-Signature`, others `X-Webhook-Signature`, and case sensitivity in header lookups varies by framework. Seeing the literal headers as delivered — not as your framework normalizes them — is the fastest way to catch a header name typo before it costs you an hour of "why is this always undefined."',
      "Timeouts and error responses are the failure modes people forget to test until production forces the issue. Most providers expect a 2xx response within a fairly tight window — often just a few seconds — and will treat a slow or non-2xx response as a failed delivery, triggering the retry behavior mentioned above. Watching what a provider actually does when your endpoint is slow (does it retry immediately, or back off?) or returns a 500 (does it distinguish a 4xx from a 5xx in its retry logic?) tells you what your handler's failure modes need to look like in practice, not just in the happy-path docs.",
      'Multi-provider integrations compound all of this. A checkout flow might receive webhooks from a payment processor, a fraud-check service, and an email provider, each with its own signature scheme, its own retry policy, and its own header conventions. Inspecting each one individually against a scratch URL before wiring them into a shared handler catches the assumption that "all our webhooks work the same way" before that assumption is baked into shared middleware that only one of the three providers actually agrees with.',
      "It's also worth deliberately triggering a provider's test or replay feature, if it has one, against the inspection URL rather than your real endpoint first. A \"resend this event\" button in a provider's dashboard is often the only way to see what a genuine retry looks like end-to-end — same idempotency key or a new one, same timestamp or a fresh one — without waiting for a real failure to happen naturally in production.",
      "None of this needs your endpoint to exist yet. You can confirm every one of these details — signature header name and format, retry behavior, exact payload shape, header casing — against a URL that does nothing but record what arrives, and only start writing the actual handler once there's nothing left to guess about.",
      "That's what the Webhook here is for: a temporary URL, live delivery inspection, and a session that expires automatically so nothing lingers after the integration is done. Nothing about it requires an account, and secrets like Authorization and cookie headers get redacted on arrival so a screenshot or a shared link doesn't leak a real credential.",
    ],
  },
  {
    slug: "uuid-v4-vs-nanoid",
    title: "UUID v4 vs Nanoid: Picking the Right ID Format",
    excerpt:
      "The right ID format depends less on randomness quality and more on where the ID ends up — a URL, a database index, or a log line.",
    category: "Guides",
    publishedAt: "2026-07-07",
    readingTime: "5 min read",
    icon: Fingerprint,
    source: "a2zutil",
    body: [
      "UUID v4 is the default most people reach for, and it's a fine default: 122 bits of randomness, a format every database and language understands natively, and collision odds low enough to not think about — you'd need to generate over a billion UUIDs a second for roughly a hundred years before a collision became likely. The cost is length: 36 characters, mostly hyphens and hex, which is annoying in a URL, a log line, or a support ticket someone has to read aloud over the phone.",
      "Nanoid trades some of that for compactness: a shorter, URL-safe string with a configurable alphabet and length, at the cost of not being a format databases treat specially. A default 21-character nanoid has about as much entropy as a UUID v4 in barely more than half the characters, because it isn't spending bits on the fixed hyphens and version markers a UUID reserves for itself. That's the real tradeoff — not security, but whether the ID needs to be a first-class type in your schema or just an opaque token nobody but your app ever parses.",
      "There's a performance angle that's easy to miss until it bites you: random UUID v4 values make bad primary keys in a B-tree-indexed table at scale, because every insert lands at a random point in the index instead of appending to the end. That causes page splits and index fragmentation that a sequential or time-sortable ID doesn't. If you're indexing heavily on the ID and inserting at high volume, this is the actual reason teams reach for ULID or a UUID v7 instead of v4 — not for the string format, but for the sortable, mostly-sequential bit layout that keeps inserts index-friendly.",
      "Nanoid has a smaller but real gotcha of its own: its default alphabet is case-sensitive, so `AbCdEf` and `abcdef` are different IDs. That's fine in a URL or an API response, but it's a problem the moment someone reads an ID aloud, types it into a support form by hand, or a case-insensitive system (some search indexes, some spreadsheet tools) normalizes it without telling you. If humans will ever transcribe the ID, a shorter alphabet without ambiguous characters (no `0`/`O`, no `1`/`l`) is worth the extra length.",
      "Storage size is a minor consideration but not a zero one: a UUID stored in a proper `uuid` column is 16 bytes on disk regardless of its 36-character text representation, while a nanoid stored as text costs roughly one byte per character. At small scale this is noise; at hundreds of millions of rows with the ID appearing in several foreign-key columns, it adds up enough to show up in a storage bill.",
      "Neither format is a substitute for a cryptographically secure random generator when the ID is actually a security token — a password-reset link, an API key, a session identifier. Both nanoid and UUID v4 libraries typically use a CSPRNG under the hood, but always confirm that before using either as anything more sensitive than an identifier, especially if a codebase has a faster, non-cryptographic random fallback wired in for performance reasons.",
      "It's worth knowing the other UUID versions exist, even if v4 stays the default. UUID v1 encodes a timestamp and the generating machine's MAC address, which makes it sortable but leaks information you usually don't want to expose in a public-facing ID. UUID v5 is deterministic — it hashes a namespace and a name into the same UUID every time, which is genuinely useful for generating a stable ID from an external identifier (an email address, a URL) without a lookup table, but useless as a source of randomness since the same input always produces the same output. UUID v7, newer and increasingly supported, is the closest thing to \"UUID v4 but sortable\": a Unix timestamp in the high bits and randomness in the low bits, which gets you both the standard 128-bit UUID format and the index-friendly insert pattern that v4 lacks.",
      "Migrating an existing table from UUID v4 to a sortable format isn't something to do casually — every foreign key referencing that column, every index built on it, and every client-side assumption about ID format has to move together, and a mid-migration state with two ID formats in the same column is its own source of bugs. It's much cheaper to pick deliberately at the start of a table's life than to revisit it once the table has millions of rows and a dozen foreign keys pointing at it.",
      "Sharding and multi-region writes add one more wrinkle worth knowing about: fully random IDs (UUID v4, nanoid) are actually an advantage in a multi-writer setup, because two regions generating IDs simultaneously essentially never collide without needing to coordinate — no shared counter, no central sequence to synchronize. A naively sequential ID scheme, by contrast, needs real coordination across writers to avoid collisions, which is exactly the coordination cost horizontally-scaled systems are usually trying to avoid. This is part of why time-sortable formats like ULID and UUID v7 still keep a large random component instead of just being a plain counter — they get most of the sort-order benefit while keeping the collision-free property that made random IDs attractive in a distributed system to begin with.",
      "A practical rule: reach for UUID v4 for anything that's a primary key or gets stored in a UUID-typed column and doesn't need to be human-typed, reach for ULID or UUID v7 when you specifically need time-sortable IDs at insert-heavy scale, and reach for a shorter nanoid-style ID for anything user-facing — short links, invite codes, session tokens shown in a URL. Optimize for what a human, a database index, or a URL bar actually has to deal with, not for entropy you don't need.",
    ],
  },
  {
    slug: "field-guide-to-case-conversion",
    title: "A Field Guide to Case Conversion: camelCase, snake_case, kebab-case",
    excerpt:
      "Every case style exists because some system it talks to enforces it — knowing which is which saves a round trip to Stack Overflow.",
    category: "Guides",
    publishedAt: "2026-06-30",
    readingTime: "4 min read",
    icon: Type,
    source: "a2zutil",
    body: [
      "camelCase shows up wherever JavaScript conventions rule: JSON API responses, JS/TS variable and function names, most frontend config files. snake_case shows up wherever Python or SQL conventions rule: database columns, Python variables and function names, a lot of REST API bodies written by backend teams that lead with Python, Ruby or Rails.",
      "kebab-case is mostly a URL and CSS convention — file names, route segments, CSS class names, HTML attributes, npm package names — because hyphens are safe in places underscores and camelCasing sometimes aren't; a browser URL bar, a CLI flag, and an HTML `data-` attribute all treat hyphens as ordinary characters, where an underscore can be visually confused with a space and camelCase just looks wrong. PascalCase is reserved for types, classes and components across nearly every language, and SCREAMING_SNAKE_CASE is the near-universal convention for constants and environment variables specifically — `DATABASE_URL`, not `databaseUrl`, is what almost every `.env` file expects, precisely so a constant is visually distinct from a regular variable at a glance.",
      "Acronyms are where every automatic converter, and most humans, disagree with each other. Is a user ID field `userID`, `userId`, or `user_id`? Converting `user_id` to camelCase mechanically gives `userId`, but a codebase with a strong Java or C# influence might expect `userID` with the acronym fully capitalized. There's no universally correct answer — the only real rule is picking one convention for acronyms and applying it consistently, because a codebase with both `userId` and `apiURL` reads as two people who never agreed on a style guide, which is usually exactly what happened.",
      "HTTP headers have their own quirky history: they're conventionally written in Train-Case — `Content-Type`, `X-Request-Id` — a capitalized-word, hyphen-separated style that's really just PascalCase with hyphens instead of nothing between words. Header names are actually case-insensitive per the HTTP spec, so `content-type` and `Content-Type` are the same header to a compliant server, but the capitalized convention persists because it's what most tooling and documentation still renders.",
      "GraphQL schemas lean camelCase for fields by convention, even when the backing database is snake_case, which means a GraphQL layer over a Postgres database is almost always doing a case conversion at the resolver level whether anyone wrote it explicitly or a library does it automatically. This is the same conversion problem showing up one layer higher in the stack, just with a framework quietly doing it instead of a developer.",
      "dot.case shows up in a narrower set of places but is worth recognizing on sight: i18n translation keys (`errors.form.required`), nested config paths, and some logging and metrics libraries that use dots to represent hierarchy the way JSON uses nested objects. It's effectively snake_case's cousin for anything that's conceptually a path rather than a single identifier, and converting a deeply nested JSON structure into flat dot-notation keys (and back) is its own small, easy-to-get-wrong conversion — an array index in the path, an escaped literal dot inside a key name, that kind of thing.",
      "Query parameters in a URL have looser conventions than almost anything else in this list, which is itself worth knowing: some APIs use snake_case (`?user_id=123`), some use camelCase (`?userId=123`), and some use kebab-case, entirely depending on the framework or team that built the API rather than any spec requirement. Unlike headers, there's no HTTP-level convention pushing query parameters toward one style, so the only reliable approach is checking each API's actual documentation rather than assuming it matches whatever convention the rest of that company's stack uses elsewhere.",
      "Renaming a field across a codebase's naming convention — say, migrating a set of database columns from snake_case to a system that expects camelCase, or the reverse — is one of the more error-prone mechanical tasks in a migration, because it has to happen consistently across migration scripts, ORM models, API serializers and any hand-written SQL that references the old names, all at once. Generating the full set of renamed identifiers up front, in whichever case convention each layer needs, and diffing that list against what actually shipped is a cheap way to catch the one column that got missed before it becomes a runtime `undefined`.",
      "The friction shows up hardest at the boundary between two systems that pick differently — a Python backend returning snake_case fields into a JavaScript frontend that wants camelCase, a database column name that needs to become a URL slug, or a constant that needs to move from an env var (`SCREAMING_SNAKE_CASE`) into application code (`camelCase` or `PascalCase`) without anyone mistyping it along the way. Doing that conversion by hand is exactly where typos creep in — a single letter transposed while manually retyping a 20-character identifier is a bug that won't show up until runtime.",
      "That's the exact conversion the String & ID Formatter here handles — camelCase, PascalCase, snake_case, CONSTANT_CASE and kebab-case, all generated simultaneously so nothing gets mistyped along the way — along with Base64 and URL encoding for the adjacent problem of getting a string safely into a header or query string once the casing itself is no longer the issue.",
    ],
  },
  {
    slug: "why-we-dont-ask-for-an-account",
    title: "Why We Don't Ask for an Account",
    excerpt:
      "An account is a cost to us and a cost to you — we'd rather earn the visit back than lock the tool behind a login.",
    category: "Product",
    publishedAt: "2026-06-23",
    readingTime: "4 min read",
    icon: ShieldCheck,
    source: "a2zutil",
    body: [
      "The tools on a2zutil.dev exist to solve a two-minute problem: format this JSON, indent this query, convert this string. An account gate adds friction to exactly the wrong moment — right when someone just wants the tool to work, not sign up for a service they'll use for ninety seconds and never think about again.",
      "It's also a real cost on our side, not just a philosophical stance. Accounts mean an auth system, password reset flows, session storage for people who aren't doing anything that needs to persist between visits, and a database of emails and credentials that now has to be secured, backed up, and eventually breach-disclosed if something goes wrong. None of that infrastructure makes the JSON formatter format JSON any better — it's pure overhead that exists to support a login screen nobody asked for.",
      "There's a data-minimization argument here too, not just a convenience one. A service that never asks for an email address can't leak an email address. Every account you don't create is a row that doesn't exist in a database that could someday be breached, sold, or subpoenaed. For tools that people use specifically because their input might be sensitive — a real API response, a real customer record pasted in for formatting — not asking for identifying information in the first place is a stronger privacy guarantee than any policy promising to protect it after the fact.",
      "Friction has a measurable cost too. Every additional step between landing on a page and getting the answer you came for loses some fraction of the people who arrived — that's true of signup forms, email verification loops, and \"create a free account to continue\" walls alike. For a tool that exists to save someone two minutes, adding a ninety-second signup flow in front of it doesn't just annoy people, it defeats the entire premise of the tool.",
      "None of this means every tool here can get away with zero state, and the Webhook and Temporary Email are the honest exception: they need a URL or an address to exist for longer than a single request, which means something has to be stored somewhere between when it's created and when it's used. The answer there isn't an account — it's a temporary session, identified by an unguessable token kept in your browser's local storage, that expires on its own after a fixed window whether or not anyone remembers it exists.",
      "That's a meaningfully different shape than an account: nothing is tied to an email address or a password, nothing persists past its expiry, and losing the token just means generating a new one rather than going through a recovery flow. It gets you exactly the statefulness the tool needs — a webhook has to still be listening tomorrow, an inbox has to still exist when the email arrives — without any of the account machinery that statefulness usually drags in with it.",
      'Abuse prevention is handled the same way, without accounts: rate limits, message and request caps, and automatic expiry do the job that a signup wall is often used for instead. It\'s slightly more work to build than "require an account and let auth handle abuse for you," but it means nobody has to hand over an identity just to use a tool for two minutes.',
      "There's a compliance angle too, even though it's not the reason this started: a service that never collects an email address, a name, or a password has a dramatically smaller GDPR and CCPA footprint than one that does. There's no \"right to be forgotten\" request to process for data that was never linked to an identity in the first place — a temporary session that already auto-expires accomplishes the same outcome as a deletion request, just proactively and for everyone, not reactively for whoever remembers to ask.",
      "It also changes what a security incident would even mean. A breach of an accounts database is a breach of emails, password hashes, and whatever personal data accumulated in profile fields over time — the kind of incident that requires user notification and carries real reputational cost. A breach of a system that only ever held short-lived, randomly-tokened sessions with no identity attached to them is a much smaller, much less sensitive thing to have happen, simply because there was never much sensitive data sitting there to lose.",
      "None of this is an argument that accounts are always wrong — plenty of products genuinely need persistent identity, saved preferences, or billing tied to a person, and building around a session token instead would be the wrong call for them. It's specifically that a two-minute formatting tool doesn't need any of that, and building the account infrastructure anyway just because it's the default pattern would be solving a problem nobody here actually has.",
      "That's the pattern going forward as new tools get added: add state only where the tool structurally needs it, let it expire rather than persist indefinitely, and never make an account the price of using something that doesn't actually require one.",
    ],
  },
];

/** Posts that should actually be rendered anywhere — listings, sitemap, related-posts rails. */
export const visibleBlogPosts: BlogPost[] = blogPosts.filter((post) => !post.hidden);

/** Hidden posts 404 on their own URL too, same as a feature-flagged-off route. */
export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return visibleBlogPosts.find((post) => post.slug === slug);
}

export function getLatestBlogPosts(count = 3): BlogPost[] {
  return [...visibleBlogPosts]
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    .slice(0, count);
}
