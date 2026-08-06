import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/text-transform")({
  beforeLoad: () => {
    throw redirect({ to: "/textify/list" });
  },
});
