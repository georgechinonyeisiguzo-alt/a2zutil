import { createFileRoute, Outlet } from "@tanstack/react-router";
import { Braces, Diff, FileSpreadsheet } from "lucide-react";
import { FEATURES } from "@/lib/feature-flags";
import { ToolTabs } from "@/components/tools/ToolTabs";

export const Route = createFileRoute("/json")({
  component: JsonLayout,
});

const allTabs = [
  { to: "/json/format" as const, label: "Format", icon: Braces, enabled: FEATURES.jsonFormatter },
  {
    to: "/json/csv" as const,
    label: "CSV",
    icon: FileSpreadsheet,
    enabled: FEATURES.jsonCsvConverter,
  },
  { to: "/json/compare" as const, label: "Compare", icon: Diff, enabled: FEATURES.jsonCompare },
];

const tabs = allTabs.filter((t) => t.enabled);

function JsonLayout() {
  return (
    <div>
      <ToolTabs tabs={tabs} />
      <Outlet />
    </div>
  );
}
