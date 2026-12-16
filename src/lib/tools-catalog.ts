import {
  Braces,
  Database,
  Type,
  Binary,
  Link2,
  Fingerprint,
  Webhook,
  ShieldCheck,
  CreditCard,
  Mail,
  FormInput,
  Plug,
  Replace,
} from "lucide-react";
import { isRouteEnabled } from "@/lib/feature-flags";

export const allTools = [
  {
    to: "/json-formatter",
    icon: Braces,
    name: "JSON Formatter",
    desc: "Pretty-print, minify and validate JSON, with auto-repair for common invalid JSON.",
  },
  {
    to: "/json-csv-converter",
    icon: Braces,
    name: "JSON to CSV",
    desc: "Convert a JSON array of objects to CSV, or paste CSV back to JSON.",
  },
  {
    to: "/json-compare",
    icon: Braces,
    name: "JSON Compare",
    desc: "Diff two JSON documents and see every added, removed and changed value.",
  },
  {
    to: "/sql-formatter",
    icon: Database,
    name: "SQL Formatter",
    desc: "Indent messy queries with uppercase or lowercase keywords.",
  },
  {
    to: "/case-converter",
    icon: Type,
    name: "Case Converter",
    desc: "camelCase, snake_case, kebab-case, PascalCase and more, all at once.",
  },
  {
    to: "/base64-encode-decode",
    icon: Binary,
    name: "Base64 Encoder / Decoder",
    desc: "Encode or decode Base64, including the URL-safe alphabet.",
  },
  {
    to: "/url-encoder-decoder",
    icon: Link2,
    name: "URL Encoder / Decoder",
    desc: "Percent-encode or decode a URL component.",
  },
  {
    to: "/uuid-generator",
    icon: Fingerprint,
    name: "UUID v4 Generator",
    desc: "Generate one or many cryptographically random UUID v4s.",
  },
  {
    to: "/text-transform",
    icon: Type,
    name: "Text Transform",
    desc: "Turn a list of lines into a delimited string, and back.",
  },
  {
    to: "/find-replace",
    icon: Replace,
    name: "Find & Replace",
    desc: "Regex, whole-word and case-sensitive search and replace, in place.",
  },
  {
    to: "/bin-checker",
    icon: CreditCard,
    name: "BIN Checker",
    desc: "Look up a card's issuer, network and country from its BIN/IIN.",
  },
  {
    to: "/temp-email",
    icon: Mail,
    name: "Temporary Email",
    desc: "Get a disposable address and watch incoming mail arrive live.",
  },
  {
    to: "/webhook",
    icon: Webhook,
    name: "Webhook",
    desc: "Get a temporary URL and inspect incoming requests live.",
  },
] as const;

export const tools = allTools.filter((t) => isRouteEnabled(t.to));

export const soon = [
  { icon: ShieldCheck, name: "JWT Decoder" },
  { icon: FormInput, name: "Dev Form Builder" },
  { icon: Plug, name: "WebSocket Tester" },
] as const;
