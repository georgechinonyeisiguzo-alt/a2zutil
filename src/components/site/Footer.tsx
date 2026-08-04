import { Link } from "@tanstack/react-router";

const tools = [
  { to: "/json-formatter", label: "JSON Formatter" },
  { to: "/sql-formatter", label: "SQL Formatter" },
  { to: "/string-id-formatter", label: "String & ID Formatter" },
  { to: "/webhook-receiver", label: "Webhook Receiver" },
] as const;

const site = [
  { to: "/about", label: "About" },
  { to: "/faq", label: "FAQ" },
  { to: "/privacy", label: "Privacy" },
  { to: "/terms", label: "Terms" },
] as const;

export function Footer() {
  return (
    <footer className="mt-20 border-t border-border bg-surface">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 md:grid-cols-4">
        <div>
          <p className="font-mono text-base font-bold">devbench</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Free developer utilities. No signup, no tracking of your input.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold">Tools</p>
          <ul className="mt-3 space-y-2">
            {tools.map((t) => (
              <li key={t.to}>
                <Link to={t.to} className="text-sm text-muted-foreground hover:text-foreground">
                  {t.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold">Site</p>
          <ul className="mt-3 space-y-2">
            {site.map((t) => (
              <li key={t.to}>
                <Link to={t.to} className="text-sm text-muted-foreground hover:text-foreground">
                  {t.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold">Coming soon</p>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>JWT Decoder</li>
            <li>Unix Timestamp Converter</li>
            <li>Regex Tester</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border px-4 py-5 text-center text-xs text-muted-foreground">
        &copy; {new Date().getFullYear()} devbench. Built for developers.
      </div>
    </footer>
  );
}
