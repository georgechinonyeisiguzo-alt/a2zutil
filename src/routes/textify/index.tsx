import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { FEATURES } from "@/lib/feature-flags";

export const Route = createFileRoute("/textify/")({
  beforeLoad: () => {
    if (FEATURES.stringIdFormatter) throw redirect({ to: "/textify/string-id" });
    if (FEATURES.textTransform) throw redirect({ to: "/textify/list" });
    throw notFound();
  },
});
