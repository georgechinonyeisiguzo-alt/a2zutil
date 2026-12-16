# a2zutil.dev

Free, no-signup developer utilities in the browser: JSON, SQL and text formatters, encoders, a webhook receiver, a temporary email inbox and a BIN checker. Built for developers who need a quick tool without creating an account.

Live: https://a2zutil.dev

## Tech stack

- TanStack Start (TanStack Router, Vite, React 19) with server-side rendering
- Nitro, deployed to Vercel (`vercel` preset, daily cron jobs in `vercel.json`)
- Tailwind CSS v4, shadcn/ui, Radix UI
- Supabase (Postgres) for webhook inboxes, temp-email storage and the BIN lookup cache
- Resend for inbound email
- TypeScript, ESLint, Prettier, bun

## Run locally

Requires [bun](https://bun.sh) (npm also works; both lockfiles are committed).

```sh
bun install
cp .env.example .env.local
bun run dev
```

The formatters and encoders work with no configuration. The webhook receiver, temp email and BIN checker need a Supabase project:

1. Create a project and apply the SQL files in `supabase/migrations/` in order.
2. Fill in the `SUPABASE_*` and `VITE_SUPABASE_*` values in `.env.local`.
3. For temp email, also set `RESEND_API_KEY`, `RESEND_WEBHOOK_SECRET` and `EMAIL_INBOUND_DOMAIN`.
4. Set `CRON_SECRET` to protect the `/api/cron/*` purge routes.

Every variable is documented in `.env.example`.

Other scripts: `bun run build`, `bun run lint`, `bun run format`.

## Folder structure

```
src/
  routes/         File-based routes: one file per tool page, plus blog, play and api/
    api/          Server routes: BIN lookup, inbound email webhook, cron purge jobs
  components/     ui/ (shadcn), tools/ (shared tool layout), site/ (header, footer), ads/, blog/
  lib/            Tool logic (SQL formatter, JSON diff/repair, text transforms), server functions, feature flags
  integrations/   Supabase clients (browser, server-only service role) and generated types
supabase/
  migrations/     Database schema, retention and rate-limit tables
docs/             Specs for planned tools
```

## Technical decisions

- Formatters and converters run entirely client-side, so input never leaves the browser. Only the webhook, temp email and BIN tools use a backend.
- Each tool has an environment-based kill switch (`VITE_FEATURE_*`). Disabling one removes its route, navigation links, sitemap entry and any API route it depends on.
- The Supabase service role key is only read in server code (`client.server.ts`). Stored webhook and email data is purged daily by cron routes, authorised with `CRON_SECRET`.
- The temp-email tool has a daily soft cap and per-IP rate limit to stay inside Resend's free inbound quota.
