import { createFileRoute } from "@tanstack/react-router";
import { FEATURES } from "@/lib/feature-flags";
import { logger } from "@/lib/logger";

const CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000;

/**
 * Cache is best-effort: if Supabase isn't configured (e.g. local dev with no
 * .env) or the query otherwise fails, we skip the cache rather than fail the
 * lookup — caching is an optimization, not a requirement for this to work.
 */
async function readCache(digits: string) {
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { readBinLookupCache } = await import("@/integrations/supabase/local-schema");
    return await readBinLookupCache(supabaseAdmin, digits);
  } catch (err) {
    logger.warn("bin_lookup.cache_read_failed", { err, digits });
    return null;
  }
}

async function writeCache(digits: string, status: number, body: unknown) {
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { writeBinLookupCache } = await import("@/integrations/supabase/local-schema");
    await writeBinLookupCache(supabaseAdmin, { bin: digits, status, body });
  } catch (err) {
    // best-effort — see readCache
    logger.warn("bin_lookup.cache_write_failed", { err, digits });
  }
}

interface ProviderResult {
  status: number;
  body: unknown;
  /** Has real issuer data — as opposed to a definitive 404 or a technically-200-but-empty record. */
  useful: boolean;
}

interface BinlistBody {
  scheme?: string | null;
  brand?: string | null;
  bank?: { name?: string | null } | null;
  country?: { name?: string | null } | null;
}

function binlistUseful(status: number, body: BinlistBody | null): boolean {
  return (
    status === 200 && !!(body?.scheme || body?.brand || body?.bank?.name || body?.country?.name)
  );
}

/** binlist.net's own JSON shape is our canonical contract — see BinResult in src/lib/bin-lookup.ts. */
async function fetchBinlist(digits: string): Promise<ProviderResult | null> {
  let upstream: Response;
  try {
    upstream = await fetch(`https://lookup.binlist.net/${digits}`, {
      headers: { "Accept-Version": "3" },
    });
  } catch (err) {
    logger.warn("bin_lookup.binlist_unreachable", { err, digits });
    return null;
  }

  if (upstream.status !== 200 && upstream.status !== 404) {
    logger.warn("bin_lookup.binlist_error", { digits, status: upstream.status });
    return null;
  }

  const bodyText = await upstream.text();
  const body: BinlistBody | null = bodyText ? JSON.parse(bodyText) : null;
  return { status: upstream.status, body, useful: binlistUseful(upstream.status, body) };
}

function countryCodeToEmoji(code: string): string {
  return code.toUpperCase().replace(/./g, (c) => String.fromCodePoint(c.charCodeAt(0) + 127397));
}

/** Normalizes handyapi.com's response shape into the same contract as binlist.net. */
async function fetchHandyApi(digits: string): Promise<ProviderResult | null> {
  let upstream: Response;
  try {
    upstream = await fetch(`https://data.handyapi.com/bin/${digits}`);
  } catch (err) {
    logger.warn("bin_lookup.handyapi_unreachable", { err, digits });
    return null;
  }

  if (!upstream.ok) {
    logger.warn("bin_lookup.handyapi_error", { digits, status: upstream.status });
    return null;
  }

  const raw = await upstream.json();
  if (raw?.Status !== "SUCCESS") {
    return { status: 404, body: { error: "No issuer found for that BIN." }, useful: false };
  }

  const country = raw.Country ?? null;
  return {
    status: 200,
    useful: true,
    body: {
      scheme: raw.Scheme ?? null,
      type: raw.Type ?? null,
      brand: [raw.Scheme, raw.CardTier].filter(Boolean).join(" ") || null,
      prepaid: null,
      country: country
        ? {
            name: country.Name ?? null,
            emoji: country.A2 ? countryCodeToEmoji(country.A2) : null,
            currency: null,
          }
        : null,
      bank: raw.Issuer ? { name: raw.Issuer, url: null, phone: null, city: null } : null,
    },
  };
}

async function respond(digits: string, result: ProviderResult) {
  if (result.status === 200 || result.status === 404) {
    await writeCache(digits, result.status, result.body);
  }
  return new Response(JSON.stringify(result.body), {
    status: result.status,
    headers: { "content-type": "application/json" },
  });
}

/**
 * Server-side proxy: binlist.net's Cloudflare WAF blocks any request
 * carrying an Origin header (i.e. all browser fetches), so lookups can no
 * longer be called client-side and are proxied through here instead. Only
 * the path param (the BIN digits) is ever forwarded.
 *
 * Tries binlist.net first; falls back to handyapi.com whenever binlist.net
 * is unreachable, rate-limited, erroring, reports a 404, or returns a
 * technically-200 but empty record. If both come back without useful data,
 * we still prefer a real "not found" answer from either provider over a
 * generic error. binlist.net's free tier also rate-limits per source IP,
 * and proxying puts every visitor's lookup behind our server's IP instead
 * of their own — so stable outcomes (200/404) are cached and shared across
 * all visitors to keep real upstream request volume low.
 */
async function lookup(digits: string) {
  if (!FEATURES.binChecker) {
    return new Response(JSON.stringify({ error: "Not found" }), {
      status: 404,
      headers: { "content-type": "application/json" },
    });
  }

  if (!/^\d{6,8}$/.test(digits)) {
    return new Response(JSON.stringify({ error: "Invalid BIN" }), {
      status: 400,
      headers: { "content-type": "application/json" },
    });
  }

  const cached = await readCache(digits);
  if (cached && Date.now() - new Date(cached.created_at).getTime() < CACHE_TTL_MS) {
    return new Response(JSON.stringify(cached.body), {
      status: cached.status,
      headers: { "content-type": "application/json" },
    });
  }

  const primary = await fetchBinlist(digits);
  if (primary?.useful) return respond(digits, primary);

  const fallback = await fetchHandyApi(digits);
  if (fallback?.useful) return respond(digits, fallback);

  const best = primary ?? fallback;
  if (best) return respond(digits, best);

  return new Response(JSON.stringify({ error: "Could not reach the BIN lookup service" }), {
    status: 502,
    headers: { "content-type": "application/json" },
  });
}

export const Route = createFileRoute("/api/bin-lookup/$digits")({
  server: {
    handlers: {
      GET: ({ params }) => lookup(params.digits),
    },
  },
});
