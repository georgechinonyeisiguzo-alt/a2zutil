/** String / ID helpers — all pure, client-side. */

function words(input: string): string[] {
  return input
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean);
}

export const caseConverters = {
  camel: (s: string) =>
    words(s)
      .map((w, i) => (i === 0 ? w.toLowerCase() : w[0]!.toUpperCase() + w.slice(1).toLowerCase()))
      .join(""),
  pascal: (s: string) =>
    words(s)
      .map((w) => w[0]!.toUpperCase() + w.slice(1).toLowerCase())
      .join(""),
  snake: (s: string) =>
    words(s)
      .map((w) => w.toLowerCase())
      .join("_"),
  constant: (s: string) =>
    words(s)
      .map((w) => w.toUpperCase())
      .join("_"),
  kebab: (s: string) =>
    words(s)
      .map((w) => w.toLowerCase())
      .join("-"),
  title: (s: string) =>
    words(s)
      .map((w) => w[0]!.toUpperCase() + w.slice(1).toLowerCase())
      .join(" "),
  upper: (s: string) => s.toUpperCase(),
  lower: (s: string) => s.toLowerCase(),
} as const;

export type CaseKey = keyof typeof caseConverters;

export const caseLabels: Record<CaseKey, string> = {
  camel: "camelCase",
  pascal: "PascalCase",
  snake: "snake_case",
  constant: "CONSTANT_CASE",
  kebab: "kebab-case",
  title: "Title Case",
  upper: "UPPERCASE",
  lower: "lowercase",
};

export function base64Encode(input: string, urlSafe = false): string {
  const bytes = new TextEncoder().encode(input);
  let binary = "";
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  const standard = btoa(binary);
  return urlSafe ? standard.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") : standard;
}

/** Accepts both standard and URL-safe Base64 (with or without padding) regardless of which was used to encode. */
export function base64Decode(input: string): string {
  let normalized = input.trim().replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/");
  while (normalized.length % 4 !== 0) normalized += "=";
  const binary = atob(normalized);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function urlEncode(input: string): string {
  return encodeURIComponent(input);
}

export function urlDecode(input: string): string {
  return decodeURIComponent(input.replace(/\+/g, " "));
}

export function uuidV4(): string {
  const c: Crypto = crypto;
  if (typeof c.randomUUID === "function") return c.randomUUID();
  const bytes = new Uint8Array(16);
  c.getRandomValues(bytes);
  bytes[6] = (bytes[6]! & 0x0f) | 0x40;
  bytes[8] = (bytes[8]! & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
