import { Link } from "@tanstack/react-router";
import { ChevronDown, Menu, TerminalSquare, X } from "lucide-react";
import { useRef, useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { isRouteEnabled } from "@/lib/feature-flags";

const allPrimaryLinks = [
  { to: "/json-formatter", label: "JSON" },
  { to: "/bin-checker", label: "BIN Checker" },
  { to: "/webhook-receiver", label: "Webhook Receiver" },
] as const;

const allMoreLinks = [
  { to: "/sql-formatter", label: "SQL" },
  { to: "/string-id-formatter", label: "String & ID" },
  { to: "/text-transform", label: "Text Transform" },
  { to: "/json-csv-converter", label: "JSON ↔ CSV" },
  { to: "/json-compare", label: "JSON Compare" },
  { to: "/temp-email", label: "Temp Email" },
  { to: "/blog", label: "Blog" },
  { to: "/about", label: "About" },
] as const;

const primaryLinks = allPrimaryLinks.filter((l) => isRouteEnabled(l.to));
const moreLinks = allMoreLinks.filter((l) => isRouteEnabled(l.to));
const navLinks = [...primaryLinks, ...moreLinks];

export function Header() {
  const [open, setOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const closeTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const openMore = () => {
    clearTimeout(closeTimeout.current);
    setMoreOpen(true);
  };

  const closeMoreDelayed = () => {
    closeTimeout.current = setTimeout(() => setMoreOpen(false), 150);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/85 backdrop-blur">
      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-3">
        <Link to="/" className="flex min-w-0 items-center gap-2">
          <span className="grid size-8 shrink-0 place-items-center rounded-md bg-primary text-primary-foreground">
            <TerminalSquare className="size-5" />
          </span>
          <span className="truncate font-mono text-lg font-bold">a2zutil.dev</span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {primaryLinks.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="rounded-md px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              activeProps={{ className: "bg-secondary text-foreground" }}
            >
              {l.label}
            </Link>
          ))}

          <DropdownMenu open={moreOpen} onOpenChange={setMoreOpen}>
            <div onMouseEnter={openMore} onMouseLeave={closeMoreDelayed}>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex items-center gap-1 rounded-md px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground data-[state=open]:bg-secondary data-[state=open]:text-foreground"
                >
                  More
                  <ChevronDown className="size-3.5" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                onMouseEnter={openMore}
                onMouseLeave={closeMoreDelayed}
              >
                {moreLinks.map((l) => (
                  <DropdownMenuItem key={l.to} asChild>
                    <Link
                      to={l.to}
                      className="w-full"
                      activeProps={{ className: "bg-secondary text-foreground" }}
                    >
                      {l.label}
                    </Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </div>
          </DropdownMenu>
        </nav>

        <button
          type="button"
          aria-label="Toggle navigation"
          onClick={() => setOpen((v) => !v)}
          className="grid size-9 place-items-center rounded-md border border-border text-foreground lg:hidden"
        >
          {open ? <X className="size-4" /> : <Menu className="size-4" />}
        </button>
      </div>

      {open ? (
        <nav className="border-t border-border px-4 pb-3 lg:hidden">
          {navLinks.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              onClick={() => setOpen(false)}
              className="block rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground"
              activeProps={{ className: "bg-secondary text-foreground" }}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      ) : null}
    </header>
  );
}
