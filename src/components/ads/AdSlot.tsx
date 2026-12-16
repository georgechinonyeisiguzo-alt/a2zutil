import { useEffect, useRef, type ReactNode } from "react";
import { FEATURES } from "@/lib/feature-flags";

// Set once a Google AdSense account is approved. Until then every slot below
// renders a labelled placeholder that reserves its layout space instead of a
// live unit — see .env.example.
const AD_CLIENT_ID = import.meta.env["VITE_ADSENSE_CLIENT_ID"] as string | undefined;
const RAIL_SLOT_ID = import.meta.env["VITE_ADSENSE_SLOT_RAIL"] as string | undefined;
const BANNER_SLOT_ID = import.meta.env["VITE_ADSENSE_SLOT_BANNER"] as string | undefined;
const RECTANGLE_SLOT_ID = import.meta.env["VITE_ADSENSE_SLOT_RECTANGLE"] as string | undefined;

export const ADSENSE_CLIENT_ID = AD_CLIENT_ID;

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

function AdPlaceholder() {
  return (
    <div className="flex size-full items-center justify-center rounded-md border border-dashed border-border bg-muted/40">
      <span className="px-2 text-center text-[10px] font-medium tracking-wide text-muted-foreground uppercase"></span>
    </div>
  );
}

function AdUnit({ slotId, format }: { slotId?: string | undefined; format: "rail" | "banner" }) {
  const pushed = useRef(false);

  useEffect(() => {
    if (!AD_CLIENT_ID || !slotId || pushed.current) return;
    pushed.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // AdSense script hasn't loaded (blocked, offline, etc.) — fine to skip.
    }
  }, [slotId]);

  if (!AD_CLIENT_ID || !slotId) return <AdPlaceholder />;

  return (
    <ins
      className="adsbygoogle"
      style={{ display: "block", width: "100%", height: "100%" }}
      data-ad-client={AD_CLIENT_ID}
      data-ad-slot={slotId}
      {...(format === "banner" ? { "data-full-width-responsive": "true" } : {})}
    />
  );
}

/**
 * Sticky half-page unit flanking the main content column. Default is a
 * 230x600 pair hidden below `min-[1400px]`; `variant="wide"` is a single
 * 300x600 shown from `min-[1280px]` — a 300-wide unit fills standard IAB
 * sizes that 230 doesn't, and one rail at a lower breakpoint reaches more
 * desktop traffic than two rails gated behind 1400.
 */
export function AdRail({
  side,
  variant = "default",
}: {
  side: "left" | "right";
  variant?: "default" | "wide";
}) {
  if (!FEATURES.adSlots) return null;

  const sizeClass =
    variant === "wide" ? "w-[300px] min-[1280px]:block" : "w-[230px] min-[1400px]:block";

  return (
    <div className={`sticky top-20 hidden h-[600px] shrink-0 ${sizeClass}`} data-ad-rail={side}>
      <AdUnit slotId={RAIL_SLOT_ID} format="rail" />
    </div>
  );
}

/**
 * Horizontal in-content ad, sized like the tool's leaderboard/banner unit.
 * `maxWidthClassName` overrides the default column width for pages whose
 * content column doesn't match either preset (e.g. `max-w-5xl`) so the
 * banner reads as aligned rather than an arbitrary narrower strip.
 */
export function AdBanner({
  wide = false,
  maxWidthClassName,
}: {
  wide?: boolean;
  maxWidthClassName?: string;
}) {
  if (!FEATURES.adSlots) return null;

  const widthClass = maxWidthClassName ?? (wide ? "max-w-6xl" : "max-w-3xl");

  return (
    <div className="border-t border-border py-6">
      <div className={`mx-auto h-24 px-4 sm:h-[160px] ${widthClass}`}>
        <AdUnit slotId={BANNER_SLOT_ID} format="banner" />
      </div>
    </div>
  );
}

/** Fixed 300x250 medium-rectangle unit for in-flow companion slots (e.g. beside a short card, under a compact list). */
export function AdRectangle({ className = "" }: { className?: string }) {
  if (!FEATURES.adSlots) return null;

  return (
    <div className={`h-[250px] w-[300px] max-w-full shrink-0 ${className}`}>
      <AdUnit slotId={RECTANGLE_SLOT_ID} format="rail" />
    </div>
  );
}

/** Anchored 320x50 unit pinned to the bottom of the viewport on mobile only. Doesn't reflow content. */
export function AdMobileAnchor() {
  if (!FEATURES.adSlots) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex h-[50px] justify-center border-t border-border bg-background lg:hidden">
      <div className="h-[50px] w-[320px] max-w-full">
        <AdUnit slotId={BANNER_SLOT_ID} format="rail" />
      </div>
    </div>
  );
}

/**
 * Wraps a page's content with sticky ad rails, matching the tiktokme.app-style layout.
 * `rails="single"` runs one wide right rail (see AdRail's `variant="wide"`) instead of the default pair.
 */
export function AdRailLayout({
  children,
  rails = "double",
}: {
  children: ReactNode;
  rails?: "double" | "single";
}) {
  if (!FEATURES.adSlots) return <>{children}</>;

  if (rails === "single") {
    return (
      <div className="mx-auto flex max-w-[1800px] items-start justify-center gap-4">
        <div className="min-w-0 flex-1">{children}</div>
        <AdRail side="right" variant="wide" />
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-[1800px] items-start justify-center gap-4">
      <AdRail side="left" />
      <div className="min-w-0 flex-1">{children}</div>
      <AdRail side="right" />
    </div>
  );
}
