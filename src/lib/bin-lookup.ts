/**
 * BIN/IIN card lookup — goes through our own /api/bin-lookup proxy, which
 * forwards to the free binlist.net API. A direct browser->binlist.net call
 * no longer works: their Cloudflare WAF blocks any request carrying an
 * Origin header.
 */

export interface BinResult {
  scheme: string | null;
  type: string | null;
  brand: string | null;
  prepaid: boolean | null;
  country: { name: string | null; emoji: string | null; currency: string | null } | null;
  bank: {
    name: string | null;
    url: string | null;
    phone: string | null;
    city: string | null;
  } | null;
}

export class BinLookupError extends Error {}

export async function lookupBin(bin: string): Promise<BinResult> {
  const allDigits = bin.replace(/\D/g, "");
  if (allDigits.length < 6) {
    throw new BinLookupError("Enter at least 6 digits (the card number's leading digits).");
  }
  // Only the leading BIN/IIN digits are ever sent — never the full card number.
  const digits = allDigits.slice(0, 8);

  let res: Response;
  try {
    res = await fetch(`/api/bin-lookup/${digits}`);
  } catch {
    throw new BinLookupError("Could not reach the BIN lookup service — check your connection.");
  }

  if (res.status === 404) throw new BinLookupError("No issuer found for that BIN.");
  if (res.status === 429)
    throw new BinLookupError(
      "Rate limit reached on the free lookup API — wait a moment and retry.",
    );
  if (!res.ok) throw new BinLookupError(`Lookup failed (status ${res.status}).`);

  const data = await res.json();
  return {
    scheme: data.scheme ?? null,
    type: data.type ?? null,
    brand: data.brand ?? null,
    prepaid: typeof data.prepaid === "boolean" ? data.prepaid : null,
    country: data.country
      ? {
          name: data.country.name ?? null,
          emoji: data.country.emoji ?? null,
          currency: data.country.currency ?? null,
        }
      : null,
    bank: data.bank
      ? {
          name: data.bank.name ?? null,
          url: data.bank.url ?? null,
          phone: data.bank.phone ?? null,
          city: data.bank.city ?? null,
        }
      : null,
  };
}
