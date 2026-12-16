import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowLeft, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AdBanner, AdRailLayout } from "@/components/ads/AdSlot";
import { soon, tools } from "@/lib/tools-catalog";

export const Route = createFileRoute("/tools")({
  head: ({ match }) => ({
    meta: [
      { title: "Free Online Developer Tools — JSON, SQL, Webhook — a2zutil.dev" },
      {
        name: "description",
        content:
          "All a2zutil.dev tools in one place: JSON formatter, SQL formatter, text and encoding utilities, BIN checker, temporary email and a live Webhook. Free, no signup.",
      },
      { property: "og:title", content: "All tools — a2zutil.dev" },
      {
        property: "og:description",
        content: "Formatters, encoders and live testing tools. Free, fast, no signup.",
      },
      { property: "og:url", content: `${match.context.origin}/tools` },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: `${match.context.origin}/tools` }],
  }),
  component: ToolsPage,
});

const TOOLS_PER_PAGE = 9;
const SOON_PER_PAGE = 3;

function ToolsPage() {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredTools = useMemo(
    () =>
      tools.filter(
        (t) =>
          !normalizedQuery ||
          t.name.toLowerCase().includes(normalizedQuery) ||
          t.desc.toLowerCase().includes(normalizedQuery),
      ),
    [normalizedQuery],
  );

  const filteredSoon = useMemo(
    () => soon.filter((t) => !normalizedQuery || t.name.toLowerCase().includes(normalizedQuery)),
    [normalizedQuery],
  );

  const pageCount = Math.max(
    Math.ceil(filteredTools.length / TOOLS_PER_PAGE),
    Math.ceil(filteredSoon.length / SOON_PER_PAGE),
    1,
  );
  const currentPage = Math.min(page, pageCount);

  const visibleTools = filteredTools.slice(
    (currentPage - 1) * TOOLS_PER_PAGE,
    currentPage * TOOLS_PER_PAGE,
  );
  const visibleSoon = filteredSoon.slice(
    (currentPage - 1) * SOON_PER_PAGE,
    currentPage * SOON_PER_PAGE,
  );

  return (
    <AdRailLayout>
      <section className="mx-auto max-w-6xl px-4 py-14">
        <h1 className="text-3xl font-bold sm:text-4xl">Tools</h1>
        <p className="mt-2 text-sm text-muted-foreground">Pick a tool and get straight to work.</p>

        <div className="relative mt-6 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search tools..."
            aria-label="Search tools"
            className="pl-9"
          />
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleTools.map((t) => (
            <Link
              key={t.to}
              to={t.to}
              className="card-surface group p-5 transition-colors hover:border-primary"
            >
              <span className="grid size-10 place-items-center rounded-lg bg-muted text-primary">
                <t.icon className="size-5" />
              </span>
              <p className="mt-4 font-semibold">{t.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">{t.desc}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm text-primary">
                Open{" "}
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
          {visibleSoon.map((t) => (
            <div key={t.name} className="card-surface p-5 opacity-60">
              <span className="grid size-10 place-items-center rounded-lg bg-muted text-muted-foreground">
                <t.icon className="size-5" />
              </span>
              <p className="mt-4 font-semibold">{t.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">Coming soon.</p>
            </div>
          ))}
        </div>

        {visibleTools.length === 0 && visibleSoon.length === 0 ? (
          <p className="mt-6 text-sm text-muted-foreground">No tools match &quot;{query}&quot;.</p>
        ) : null}

        {pageCount > 1 ? (
          <div className="mt-8 flex items-center justify-center gap-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={currentPage <= 1}
            >
              <ArrowLeft className="size-3.5" /> Previous
            </Button>
            <span className="text-sm text-muted-foreground">
              Page {currentPage} of {pageCount}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
              disabled={currentPage >= pageCount}
            >
              Next <ArrowRight className="size-3.5" />
            </Button>
          </div>
        ) : null}
      </section>

      <AdBanner wide />
    </AdRailLayout>
  );
}
