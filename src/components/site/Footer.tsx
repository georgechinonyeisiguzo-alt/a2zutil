import { Link } from "@tanstack/react-router";
import { isRouteEnabled } from "@/lib/feature-flags";

const allTools = [
  { to: "/json-formatter", label: "JSON Formatter" },
  { to: "/sql-formatter", label: "SQL Formatter" },
  { to: "/string-id-formatter", label: "String & ID Formatter" },
  { to: "/text-transform", label: "Text Transform" },
  { to: "/json-csv-converter", label: "JSON ↔ CSV Converter" },
  { to: "/json-compare", label: "JSON Compare" },
  { to: "/bin-checker", label: "BIN Checker" },
  { to: "/temp-email", label: "Temporary Email" },
  { to: "/webhook-receiver", label: "Webhook" },
] as const;

const tools = allTools.filter((t) => isRouteEnabled(t.to));

const site = [
  { to: "/blog", label: "Blog" },
  { to: "/about", label: "About" },
  { to: "/faq", label: "FAQ" },
  { to: "/contact", label: "Contact" },
  { to: "/privacy", label: "Privacy" },
  { to: "/terms", label: "Terms" },
] as const;

export function Footer() {
  return (
    <footer className="mt-20 border-t border-border bg-surface">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 md:grid-cols-4">
        <div>
          <p className="font-mono text-base font-bold">a2zutil.dev</p>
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
        &copy; {new Date().getFullYear()} a2zutil.dev. A to Z Utilities. All rights reserved.
      </div>
    </footer>
  );
}
