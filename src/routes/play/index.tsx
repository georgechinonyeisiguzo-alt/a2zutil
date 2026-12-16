import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Scale } from "lucide-react";
import { useState } from "react";
import { AdBanner, AdRailLayout } from "@/components/ads/AdSlot";
import { FEATURES } from "@/lib/feature-flags";
import { gameCategories, liveGames, type GameCategory } from "@/lib/games/catalog";

export const Route = createFileRoute("/play/")({
  beforeLoad: () => {
    if (!FEATURES.play) throw notFound();
  },
  head: ({ match }) => ({
    meta: [
      { title: "Play Free Online Games — OgaLawyer — a2zutil.dev" },
      {
        name: "description",
        content:
          "Free in-browser games for a break between tasks. Play OgaLawyer, a Lagos courtroom game. Nothing to install, no signup.",
      },
      { property: "og:title", content: "Play — a2zutil.dev" },
      {
        property: "og:description",
        content: "Free in-browser games for a break between tasks. No install, no signup.",
      },
      { property: "og:url", content: `${match.context.origin}/play` },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: `${match.context.origin}/play` }],
  }),
  component: PlayHub,
});

function PlayHub() {
  const [category, setCategory] = useState<GameCategory | "All">("All");
  const games = liveGames.filter((g) => category === "All" || g.category === category);

  return (
    <AdRailLayout>
      <div className="mx-auto max-w-5xl px-4 pt-8 pb-12">
        <p className="font-mono text-xs text-muted-foreground">
          <Link to="/" className="hover:text-foreground">
            a2zutil.dev
          </Link>{" "}
          / play
        </p>
        <h1 className="mt-4 text-3xl font-bold sm:text-4xl">Play</h1>
        <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
          Quick in-browser games for a break. Nothing to install.
        </p>

        <div className="mt-6 flex flex-wrap gap-1" role="tablist" aria-label="Game categories">
          {(["All", ...gameCategories] as const).map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={category === c}
              onClick={() => setCategory(c)}
              className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
                category === c
                  ? "bg-secondary text-foreground"
                  : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {games.map((g) => (
            <a
              key={g.slug}
              href={g.href}
              target="_blank"
              rel="noopener"
              className="card-surface group overflow-hidden transition-colors hover:border-accent"
            >
              <div className="grid-backdrop-flat relative grid h-36 place-items-center border-b border-border bg-background">
                <span className="absolute top-3 left-3 rounded-md border border-border bg-surface px-2 py-0.5 font-mono text-xs text-muted-foreground">
                  {g.category}
                </span>
                <Scale className="size-10 text-accent" />
              </div>
              <div className="p-4">
                <p className="font-semibold">{g.name}</p>
                <p className="mt-1 text-sm text-muted-foreground">{g.tagline}</p>
                <p className="mt-4 text-sm text-accent">Play →</p>
              </div>
            </a>
          ))}
        </div>
      </div>
      <AdBanner wide />
    </AdRailLayout>
  );
}
