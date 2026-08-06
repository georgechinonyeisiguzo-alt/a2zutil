import { Link } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";

export type ToolTabItem = {
  to: string;
  label: string;
  icon: LucideIcon;
};

/**
 * Prominent segmented tab bar for parent tool pages (e.g. /json, /textify)
 * that bundle several related tools. Sized and colored to read as primary
 * navigation, not a decorative rule — a plain muted pill here is easy to
 * miss sitting right under the header.
 */
export function ToolTabs({ tabs }: { tabs: ToolTabItem[] }) {
  if (tabs.length < 2) return null;

  return (
    <div className="border-b border-border bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-4">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-border bg-background p-1.5 shadow-sm">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <Link
                key={tab.to}
                to={tab.to}
                className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                activeProps={{
                  className: "!bg-primary !text-primary-foreground shadow",
                }}
              >
                <Icon className="size-4" />
                {tab.label}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
