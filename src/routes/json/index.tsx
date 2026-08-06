import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { FEATURES } from "@/lib/feature-flags";

export const Route = createFileRoute("/json/")({
  beforeLoad: () => {
    if (FEATURES.jsonFormatter) throw redirect({ to: "/json/format" });
    if (FEATURES.jsonCsvConverter) throw redirect({ to: "/json/csv" });
    if (FEATURES.jsonCompare) throw redirect({ to: "/json/compare" });
    throw notFound();
  },
});
