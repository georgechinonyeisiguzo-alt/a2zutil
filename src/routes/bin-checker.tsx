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
  head: () => ({
    meta: [
      { title: "BIN — Card Issuer Lookup — a2zutil.dev" },
      {
        name: "description",
        content:
          "Look up a card's issuing bank, network, type and country from its BIN/IIN. Only the first 6 digits ever leave your browser.",
      },
      { property: "og:title", content: "BIN / IIN Checker — a2zutil.dev" },
      {
        property: "og:description",
        content: "Card BIN/IIN issuer lookup.",
      },
      { property: "og:url", content: "/bin-checker" },
      { property: "og:type", content: "article" },
    ],
    links: [{ rel: "canonical", href: "/bin-checker" }],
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
            Card number or BIN/IIN (6 digits)
          </label>
          <div className="mt-2 flex flex-wrap gap-2">
            <Input
              id="bin"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && digits.length >= 6 && handleLookup()}
              placeholder="e.g. 453275"
              inputMode="numeric"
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
          is the first 6 digits of a payment card number. It identifies the issuing bank, the
          card network (Visa, Mastercard, Amex, …), the card type (credit, debit, prepaid) and the
          issuing country — before the rest of the card number that identifies the individual
          account.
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
          so only the first 6 digits are ever sent, never a full card number. Useful for validating
          test card ranges, debugging a payment integration, or checking which network and country a
          BIN belongs to.
        </p>
      </ContentSection>

      <AdBanner />

      <ContentSection title="How to use it">
        <ol className="list-decimal space-y-2 pl-5">
          <li>Enter a BIN (6 digits) only digits are used.</li>
          <li>Press &quot;Look up issuer&quot; to fetch network, type, brand, country and bank.</li>
        </ol>
      </ContentSection>

      <RelatedTools exclude="/bin-checker" />

      <AdBanner />

      <FaqSection
        title="BIN/IIN checker FAQ"
        items={[
          {
            q: "Is my card sent anywhere?",
            a: "No. Only the leading 6 digits (the BIN/IIN) are sent to the lookup API — the rest of any card number you paste is discarded before the request is made.",
          },
          {
            q: "Why did the issuer lookup fail?",
            a: "Either the BIN isn't in the lookup provider's database, or the free API's rate limit was hit — wait a few seconds and retry.",
          },
          {
            q: "Where does the issuer data come from?",
            a: "From binlist.net, a free third-party BIN database. It is community-maintained and not guaranteed to be complete or fully current.",
          },
          {
            q: "Can I use this to generate valid card numbers?",
            a: "No, this tool only looks up and validates — it does not generate card numbers.",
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
