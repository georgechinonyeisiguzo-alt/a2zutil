import { AlignLeft, Binary, Fingerprint, Link2, Replace, Type } from "lucide-react";
import { FEATURES } from "@/lib/feature-flags";

/** Shared sibling-tool nav strip for the six text-related tool pages — one ToolTabs list, reused everywhere so they can't drift out of sync. */
export const textToolTabs = [
  {
    to: "/case-converter" as const,
    label: "Case Converter",
    icon: Type,
    enabled: FEATURES.stringIdFormatter,
  },
  {
    to: "/base64-encode-decode" as const,
    label: "Base64",
    icon: Binary,
    enabled: FEATURES.stringIdFormatter,
  },
  {
    to: "/url-encoder-decoder" as const,
    label: "URL Encode",
    icon: Link2,
    enabled: FEATURES.stringIdFormatter,
  },
  {
    to: "/uuid-generator" as const,
    label: "UUID Generator",
    icon: Fingerprint,
    enabled: FEATURES.stringIdFormatter,
  },
  {
    to: "/text-transform" as const,
    label: "Text Transform",
    icon: AlignLeft,
    enabled: FEATURES.textTransform,
  },
  {
    to: "/find-replace" as const,
    label: "Find & Replace",
    icon: Replace,
    enabled: FEATURES.findReplace,
  },
].filter((t) => t.enabled);
