import { Link } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";

export type ToolTabItem = {
  to: string;
  label: string;
  icon: LucideIcon;
};

/**
 * Underlined navigation strip between sibling tool pages (e.g. /json,
 * /textify) — each entry is a full page load to a different URL, so it's
 * styled as "current location" (underline + aria-current) rather than as a
 * filled pill, which elsewhere on these pages means "selected mode" for
 * stateful, single-page controls. Keeping the two visually distinct is the
 * point: users shouldn't have to guess which green means what.
 */
export function ToolTabs({ tabs }: { tabs: ToolTabItem[] }) {
  if (tabs.length < 2) return null;

  return (
    <nav aria-label="Related tools" className="border-b border-border bg-surface">
      <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <Link
              key={tab.to}
              to={tab.to}
              className="flex items-center gap-2 border-b-2 border-transparent px-3 py-3 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground"
              activeProps={{
                className: "!border-primary !text-foreground",
                "aria-current": "page",
              }}
            >
              <Icon className="size-4" />
              {tab.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
