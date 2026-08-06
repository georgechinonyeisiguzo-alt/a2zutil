import { createFileRoute, Outlet } from "@tanstack/react-router";
import { Type, AlignLeft } from "lucide-react";
import { FEATURES } from "@/lib/feature-flags";
import { ToolTabs } from "@/components/tools/ToolTabs";

export const Route = createFileRoute("/textify")({
  component: TextifyLayout,
});

const allTabs = [
  {
    to: "/textify/string-id" as const,
    label: "String & ID",
    icon: Type,
    enabled: FEATURES.stringIdFormatter,
  },
  {
    to: "/textify/list" as const,
    label: "Text Transform",
    icon: AlignLeft,
    enabled: FEATURES.textTransform,
  },
];

const tabs = allTabs.filter((t) => t.enabled);

function TextifyLayout() {
  return (
    <div>
      <ToolTabs tabs={tabs} />
      <Outlet />
    </div>
  );
}
