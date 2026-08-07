import { createFileRoute, redirect } from "@tanstack/react-router";

const TARGET_BY_MODE = {
  case: "/case-converter",
  base64: "/base64-encode-decode",
  url: "/url-encoder-decoder",
  uuid: "/uuid-generator",
} as const;

/**
 * Split into /case-converter, /base64-encode-decode, /url-encoder-decoder
 * and /uuid-generator — each with its own H1, title, meta and content
 * instead of one page trying to rank for four unrelated search intents.
 * This route stays as a permanent redirect (mapping the old ?mode= param
 * to its new page) so old links and bookmarks still land somewhere real.
 */
export const Route = createFileRoute("/string-id-formatter")({
  beforeLoad: ({ search }) => {
    const { mode, dir } = search as { mode?: string; dir?: string };
    const to = (mode && TARGET_BY_MODE[mode as keyof typeof TARGET_BY_MODE]) || "/case-converter";
    throw redirect({ to, search: dir ? { dir } : true, statusCode: 301 });
  },
});
