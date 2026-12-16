import { gamePaths } from "@/lib/games/catalog";

/**
 * Per-tool kill switches, controlled entirely from env vars — see
 * .env.example. Set VITE_FEATURE_<NAME>=false to disable a tool: its route
 * 404s, it drops out of the header/footer nav, the homepage grid and the
 * sitemap, and any API routes it depends on stop serving requests. Leaving
 * a var unset (or any value other than the literal string "false") keeps
 * the tool enabled — this is a kill switch, not an opt-in flag.
 */
export const FEATURES = {
  jsonFormatter: import.meta.env["VITE_FEATURE_JSON_FORMATTER"] !== "false",
  sqlFormatter: import.meta.env["VITE_FEATURE_SQL_FORMATTER"] !== "false",
  stringIdFormatter: import.meta.env["VITE_FEATURE_STRING_ID_FORMATTER"] !== "false",
  textTransform: import.meta.env["VITE_FEATURE_TEXT_TRANSFORM"] !== "false",
  findReplace: import.meta.env["VITE_FEATURE_FIND_REPLACE"] !== "false",
  jsonCsvConverter: import.meta.env["VITE_FEATURE_JSON_CSV_CONVERTER"] !== "false",
  jsonCompare: import.meta.env["VITE_FEATURE_JSON_COMPARE"] !== "false",
  binChecker: import.meta.env["VITE_FEATURE_BIN_CHECKER"] !== "false",
  tempEmail: import.meta.env["VITE_FEATURE_TEMP_EMAIL"] !== "false",
  webhookReceiver: import.meta.env["VITE_FEATURE_WEBHOOK_RECEIVER"] !== "false",
  play: import.meta.env["VITE_FEATURE_PLAY"] !== "false",
  adSlots: import.meta.env["VITE_FEATURE_AD_SLOTS"] !== "false",
  toolRequests: import.meta.env["VITE_FEATURE_TOOL_REQUESTS"] !== "false",
  analytics: import.meta.env["VITE_FEATURE_ANALYTICS"] !== "false",
} as const;

export type FeatureKey = keyof typeof FEATURES;

/** Tool routes gated by a flag — excludes cross-cutting flags like `adSlots` that don't map to a single route. */
type RouteFeatureKey = Exclude<FeatureKey, "adSlots" | "toolRequests" | "analytics">;

export const FEATURE_ROUTES: Record<RouteFeatureKey, string | string[]> = {
  jsonFormatter: "/json-formatter",
  sqlFormatter: "/sql-formatter",
  // Split into four pages sharing one kill switch — see string-id-formatter.tsx.
  stringIdFormatter: [
    "/case-converter",
    "/base64-encode-decode",
    "/url-encoder-decoder",
    "/uuid-generator",
  ],
  textTransform: "/text-transform",
  findReplace: "/find-replace",
  jsonCsvConverter: "/json-csv-converter",
  jsonCompare: "/json-compare",
  binChecker: "/bin-checker",
  tempEmail: "/temp-email",
  webhookReceiver: "/webhook",
  // The Play hub and every game page share one kill switch.
  play: ["/play", ...gamePaths],
};

/** True unless `path` names a known tool route whose flag is off. */
export function isRouteEnabled(path: string): boolean {
  const key = (Object.keys(FEATURE_ROUTES) as RouteFeatureKey[]).find((k) => {
    const routes = FEATURE_ROUTES[k];
    return Array.isArray(routes) ? routes.includes(path) : routes === path;
  });
  return key === undefined || FEATURES[key];
}
