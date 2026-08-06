import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/string-id-formatter")({
  beforeLoad: () => {
    throw redirect({ to: "/textify/string-id" });
  },
});
