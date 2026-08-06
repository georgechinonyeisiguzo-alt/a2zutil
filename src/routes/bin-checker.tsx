import { createFileRoute, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { FEATURES } from "@/lib/feature-flags";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ContentSection, FaqSection, RelatedTools, ToolHero } from "@/components/tools/ToolPage";
import { BinLookupError, lookupBin, type BinResult } from "@/lib/bin-lookup";
import { AdBanner, AdRailLayout } from "@/components/ads/AdSlot";

export const Route = createFileRoute("/bin-checker")({
  beforeLoad: () => {
    if (!FEATURES.binChecker) throw notFound();
  },
  head: ({ match }) => ({
    meta: [
      { title: "BIN — Card Issuer Lookup — a2zutil.dev" },
      {
        name: "description",
        content:
          "Look up a card's issuing bank, network, type and country from its BIN/IIN. Only the first 6-8 digits ever leave your browser.",
      },
      { property: "og:title", content: "BIN / IIN Checker — a2zutil.dev" },
      {
        property: "og:description",
        content: "Card BIN/IIN issuer lookup.",
      },
      { property: "og:url", content: "/bin-checker" },
      { property: "og:type", content: "article" },
    ],
    links: [{ rel: "canonical", href: `${match.context.origin}/bin-checker` }],
  }),
  component: BinCheckerPage,
});

function BinCheckerPage() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<BinResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const digits = input.replace(/\D/g, "");

  async function handleLookup() {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const r = await lookupBin(digits);
      setResult(r);
    } catch (e) {
      setError(e instanceof BinLookupError ? e.message : "Lookup failed. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AdRailLayout>
      <ToolHero
        title="BIN Checker"
        tagline="Look up a card's issuing bank, network, type and country from its BIN/IIN."
      />

      <section className="mx-auto max-w-6xl px-4 py-8">
        <div className="card-surface p-4">
          <label htmlFor="bin" className="text-xs font-medium text-muted-foreground">
            BIN/IIN (first 6-8 digits only)
          </label>
          <p className="mt-1 text-xs text-muted-foreground">
            Issuer identification only — this does not validate whether a card number is real or
            usable. Never enter a full card number.
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Input
              id="bin"
              value={input}
              onChange={(e) => setInput(e.target.value.replace(/\D/g, "").slice(0, 8))}
              onKeyDown={(e) => e.key === "Enter" && digits.length >= 6 && handleLookup()}
              placeholder="e.g. 453275"
              inputMode="numeric"
              maxLength={8}
              spellCheck={false}
              className="max-w-xs font-mono"
            />
            <Button onClick={handleLookup} disabled={digits.length < 6 || loading}>
              <Search /> {loading ? "Looking up…" : "Look up issuer"}
            </Button>
          </div>

          {error ? (
            <p className="mt-4 rounded-md border border-destructive px-3 py-2 font-mono text-xs text-destructive">
              {error}
            </p>
          ) : null}

          {result ? (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <InfoRow label="Network" value={result.scheme} />
              <InfoRow label="Type" value={result.type} />
              <InfoRow label="Brand" value={result.brand} />
              <InfoRow
                label="Prepaid"
                value={result.prepaid === null ? null : result.prepaid ? "Yes" : "No"}
              />
              <InfoRow
                label="Country"
                value={
                  result.country
                    ? [result.country.emoji, result.country.name].filter(Boolean).join(" ")
                    : null
                }
              />
              <InfoRow label="Currency" value={result.country?.currency ?? null} />
              <InfoRow label="Issuing bank" value={result.bank?.name ?? null} />
              <InfoRow label="Bank city" value={result.bank?.city ?? null} />
            </div>
          ) : null}
        </div>
      </section>

      <AdBanner wide />

      <ContentSection title="What is a BIN/IIN?">
        <p>
          The Bank Identification Number (BIN), also called the Issuer Identification Number (IIN),
          is the leading run of digits at the front of a payment card number. It identifies the
          issuing bank, the card network (Visa, Mastercard, Amex, …), the card type (credit, debit,
          prepaid) and the issuing country — before the rest of the number, which identifies the
          individual account and ends in a Luhn check digit used to catch typos.
        </p>
        <p>
          For most of the industry&apos;s history that leading run was exactly 6 digits, and a lot
          of older documentation and code still assumes that. The ISO/IEC 7812 standard that governs
          card numbering has since extended it to 8 digits for newer ranges, so a lookup that only
          reads 6 digits can misidentify a card issued under one of the newer 8-digit ranges — which
          is why this tool accepts and sends up to 8 digits rather than hard-coding 6.
        </p>
      </ContentSection>

      <ContentSection title="Why use this tool">
        <p>
          The issuer lookup is proxied through our server to the free{" "}
          <a
            href="https://binlist.net"
            target="_blank"
            rel="noreferrer"
            className="text-primary underline"
          >
            binlist.net
          </a>{" "}
          API — unlike the formatters elsewhere on this site, that request does leave your device,
          so only the first 6-8 digits are ever sent, never a full card number.
        </p>
        <p>
          The most common use is debugging a payment integration during development: test card
          numbers from Stripe, Braintree and similar providers each map to a specific network and
          type, and confirming a test BIN resolves the way you expect is a fast sanity check before
          blaming your integration code for a decline that&apos;s actually coming from the test card
          itself. It&apos;s also useful for building or auditing fraud rules that key off card type
          or issuing country, and for double-checking which network a customer support ticket&apos;s
          card range actually belongs to before escalating it.
        </p>
      </ContentSection>

      <AdBanner />

      <ContentSection title="Reading the result">
        <p>
          <strong>Scheme</strong> is the payment network — Visa, Mastercard, Amex, Discover — and{" "}
          <strong>brand</strong> is a more specific product under that network, which can differ
          from the scheme on co-branded or white-label cards. <strong>Type</strong> tells you
          whether the underlying account is credit, debit or prepaid, and <strong>prepaid</strong>{" "}
          specifically flags gift-card and reloadable ranges, which matters if your integration
          needs to reject prepaid cards for a subscription that requires a card capable of recurring
          charges.
        </p>
        <p>
          Not every field is always populated. binlist.net is a community-maintained database, and
          BIN ranges are periodically bought, sold or reassigned between banks — a lookup can
          correctly identify the network and country while leaving bank name or city blank simply
          because that particular range hasn&apos;t been documented yet. A blank field is a data
          gap, not a sign the BIN itself is invalid.
        </p>
      </ContentSection>

      <ContentSection title="How to use it">
        <ol className="list-decimal space-y-2 pl-5">
          <li>
            Enter a BIN (6-8 digits) — only digits are used, and typing further is capped there.
          </li>
          <li>Press &quot;Look up issuer&quot; to fetch network, type, brand, country and bank.</li>
          <li>
            If the lookup returns no result, try dropping back to just the first 6 digits — very new
            8-digit ranges are sometimes only indexed under their 6-digit prefix.
          </li>
        </ol>
      </ContentSection>

      <RelatedTools exclude="/bin-checker" />

      <AdBanner />

      <FaqSection
        title="BIN/IIN checker FAQ"
        items={[
          {
            q: "Is my card sent anywhere?",
            a: "No. Only the leading 6-8 digits (the BIN/IIN) are sent to the lookup API — the rest of any card number you paste is discarded before the request is made, and the input field itself is capped at 8 digits so a full number can't be typed in.",
          },
          {
            q: "Why did the issuer lookup fail?",
            a: "Either the BIN isn't in the lookup provider's database, or the free API's rate limit was hit — wait a few seconds and retry. Very new 8-digit ranges sometimes only resolve under their 6-digit prefix.",
          },
          {
            q: "Where does the issuer data come from?",
            a: "From binlist.net, a free third-party BIN database. It is community-maintained and not guaranteed to be complete or fully current.",
          },
          {
            q: "Why are some fields blank in the result?",
            a: "BIN ranges are periodically bought, sold or reassigned between issuing banks, and not every range has been fully documented in the community database — a blank bank name or city means that field hasn't been recorded, not that the BIN itself is invalid.",
          },
          {
            q: "Should I use 6 or 8 digits?",
            a: "8 if you have them — card numbering has moved from 6-digit to 8-digit issuer ranges under the ISO/IEC 7812 standard, so 8 digits identifies the issuer more precisely on newer cards. 6 still works for older ranges.",
          },
          {
            q: "Can I use this to generate valid card numbers?",
            a: "No, this tool only looks up an issuer from digits you already have — it does not generate or validate full card numbers.",
          },
        ]}
      />

      <AdBanner />
    </AdRailLayout>
  );
}

function InfoRow({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div className="rounded-md bg-background px-3 py-2">
      <p className="font-mono text-[11px] text-muted-foreground">{label}</p>
      <p className="text-sm">{value || "—"}</p>
    </div>
  );
}
