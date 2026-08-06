import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/webhook-receiver")({
  beforeLoad: () => {
    throw redirect({ to: "/webhook", search: true });
  },
});
