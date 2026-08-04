# Dev Toolkit Hub

Lovable Prompt — Dev Utility Site MVP

Build a developer utility web app called [YOUR SITE NAME=*Pick a name for me] — a free, no-signup toolkit for developers. MVP scope: a homepage/hub, three formatter tool pages, and one webhook receipt tool.

Tech & Structure

React + Tailwind (Lovable defaults are fine), fully responsive, fast load times, no unnecessary client libraries.

Each tool lives on its own dedicated route (flat URL, not nested under /tools):

/ — Homepage

/json-formatter

/sql-formatter

/string-id-formatter

/webhook-receiver

Clean, consistent header (logo, nav links to each tool, "About") and footer (tool directory links, About, FAQ, Privacy/Terms placeholders) shared across all pages.

Keep the design minimal, fast, and uncluttered — dev tools need to feel instant and trustworthy, not busy.

Homepage (/)

Structure this as a hub, not a tool — no formatter widget on this page. Sections, top to bottom:

Hero — one-line value prop (e.g. "Free developer tools — formatters, webhook testing, and more. No signup required.") plus a short subline.

Tool grid — a card for each tool (icon, name, one-line description), linking to its dedicated page. Make the 4 MVP tools prominent; leave room to add more cards later (e.g. "JWT Decoder," "Unix Timestamp Converter" as "coming soon" placeholders).

"Why [Site Name]" — 3-4 short trust/value blocks (e.g. "No sign-in required," "100% free," "Works on any device," "Multiple tools in one place") — short cards with icon + heading + one sentence, similar in spirit to a typical free-tool site's trust section.

Short intro/SEO copy block — a few paragraphs of plain content about what the site offers and why someone would use it, for indexing purposes.

FAQ section — 5-8 general questions about the site (Is it free? Do I need to sign up? Is my data stored? Which tools are available?).

Formatter tool pages (JSON, SQL, String/ID)

Each of these three pages should follow the same content pattern, tool-specific content only:

Tool zone (top, isolated, ad-free) — large input textarea, formatted output area, action buttons (Format, Minify if applicable, Copy, Clear). No ads or distracting content near this zone. Should work entirely client-side (no data sent to a server) — call this out explicitly in the UI for user trust (e.g. "Runs entirely in your browser — nothing is sent to our servers").

Below the tool — content sections (this is where ad slots will later go, so structure with clear section breaks):

Short "What is [X] formatting?" explainer (2-3 paragraphs)

"Why use this tool" / comparison-style content (what makes it fast/free/private)

"How to use it" — simple numbered steps

Related tools section (links to the other 3 MVP tools)

Tool-specific FAQ (5-8 questions)

JSON Formatter specifics

Input: raw/minified JSON. Output: pretty-printed, indented, syntax-highlighted JSON.

Include a toggle or secondary mode for Minify (compact JSON) and Validate (show clear error message with line/position if invalid).

Include a Stringify and Unstringify mode toggle (escape JSON as a string literal / unescape back).

Copy-to-clipboard button on output.

SQL Formatter specifics

Input: raw/minified SQL query. Output: formatted/indented SQL with keyword casing options (uppercase/lowercase keywords toggle).

Support common dialects generically (don't need dialect-specific parsing for MVP — a general formatter is fine).

Copy-to-clipboard button on output.

String/ID Formatter specifics

Multi-mode tool with a mode selector, supporting at minimum:

Case conversion: camelCase, snake_case, kebab-case, PascalCase, UPPERCASE, lowercase

Base64 encode/decode

URL encode/decode

UUID/GUID generator (v4, with a "generate" button and copy button)

Copy-to-clipboard on every output.

Webhook Receiver page (/webhook-receiver)

This page does not need to follow the marketing-content pattern above — treat it as an active working tool/session, not a landing page. Use your best judgment on UI/UX for this one. Functionally it should:

Generate a unique, temporary URL per session that the user can copy and use as a webhook destination (e.g. point Stripe/Flutterwave/any service's webhook config at it).

Display incoming requests in real time as they arrive — method, headers, body (pretty-printed if JSON), timestamp.

Let the user inspect/expand each received request, and copy the raw payload.

Session-based history is fine for MVP (doesn't need to persist long-term or require login) — a "this session expires in X hours" note is enough.

Clear, simple "Getting Started" instructions at the top (copy this URL → paste it into your webhook config → send a test event).

General notes

No user accounts/auth needed for MVP — everything should work anonymously.

Keep page titles, meta descriptions, and headings unique per tool page (important for SEO — don't reuse the same title tag across pages).

Prioritize mobile responsiveness — dev tools get a surprising amount of mobile/tablet traffic from people checking something quickly.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/5bfed95f-a957-4f8d-a453-f333fc0b1ed8).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
