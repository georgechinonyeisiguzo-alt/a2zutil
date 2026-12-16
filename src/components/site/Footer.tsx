import { Link } from "@tanstack/react-router";
import { isRouteEnabled } from "@/lib/feature-flags";
import { liveGames } from "@/lib/games/catalog";

const allTools = [
  { to: "/tools", label: "All tools" },
  { to: "/json-formatter", label: "JSON Tools" },
  { to: "/sql-formatter", label: "SQL Formatter" },
  { to: "/case-converter", label: "Text" },
  { to: "/text-transform", label: "Text Transform" },
  { to: "/find-replace", label: "Find & Replace" },
  { to: "/bin-checker", label: "BIN Checker" },
  { to: "/temp-email", label: "Temporary Email" },
  { to: "/webhook", label: "Webhook" },
] as const;

const tools = allTools.filter((t) => isRouteEnabled(t.to));

const games = isRouteEnabled("/play") ? liveGames : [];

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
            Free online utilities. No signup, no tracking of your input.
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
        {games.length > 0 ? (
          <div>
            <p className="text-sm font-semibold">Play</p>
            <ul className="mt-3 space-y-2">
              <li>
                <Link to="/play" className="text-sm text-muted-foreground hover:text-foreground">
                  All games
                </Link>
              </li>
              {games.map((g) => (
                <li key={g.slug}>
                  <a
                    href={g.href}
                    target="_blank"
                    rel="noopener"
                    className="text-sm text-muted-foreground hover:text-foreground"
                  >
                    {g.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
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
      </div>
      <div className="border-t border-border px-4 py-5 text-center text-xs text-muted-foreground">
        &copy; {new Date().getFullYear()} a2zutil.dev. A to Z Utilities. All rights reserved.
      </div>
    </footer>
  );
}
