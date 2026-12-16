// Structured server-side logging for critical paths and external API calls.
// Emits one JSON object per line to console — Vercel's log pipeline ingests
// console output as-is, and JSON lines are what makes those logs filterable
// there. Deliberately has no side effects at import time (unlike
// error-capture.ts's console.error patch) so it's safe to import anywhere,
// including files that ship a client stub (route handlers, *.functions.ts).

type LogFields = Record<string, unknown>;

function describeError(error: unknown): string {
  if (error instanceof Error) {
    const cause = error.cause instanceof Error ? ` (caused by: ${error.cause.message})` : "";
    return `${error.stack ?? error.message}${cause}`;
  }
  return typeof error === "string" ? error : JSON.stringify(error);
}

function write(level: "info" | "warn" | "error", event: string, fields: LogFields) {
  const { err, ...rest } = fields;
  const line = {
    time: new Date().toISOString(),
    level,
    event,
    ...rest,
    ...(err !== undefined && { error: describeError(err) }),
  };
  const sink = level === "error" ? console.error : level === "warn" ? console.warn : console.log;
  sink(JSON.stringify(line));
}

/** event names use dot.separated namespaces, e.g. "webhook_inbox.create_failed" */
export const logger = {
  info: (event: string, fields: LogFields = {}) => write("info", event, fields),
  warn: (event: string, fields: LogFields = {}) => write("warn", event, fields),
  error: (event: string, fields: LogFields = {}) => write("error", event, fields),
};
