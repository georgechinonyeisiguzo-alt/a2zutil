import { createFileRoute, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { FEATURES } from "@/lib/feature-flags";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/tools/CopyButton";
import {
  ContentSection,
  FaqSection,
  HowToUse,
  RelatedTools,
  ToolHero,
} from "@/components/tools/ToolPage";
import { ToolTabs } from "@/components/tools/ToolTabs";
import { textToolTabs } from "@/lib/text-tool-tabs";
import { uuidV4 } from "@/lib/string-tools";
import { AdBanner, AdRailLayout } from "@/components/ads/AdSlot";

export const Route = createFileRoute("/uuid-generator")({
  beforeLoad: () => {
    if (!FEATURES.stringIdFormatter) throw notFound();
  },
  head: ({ match }) => ({
    meta: [
      { title: "Free Online UUID v4 Generator — a2zutil.dev" },
      {
        name: "description",
        content:
          "Generate cryptographically random UUID v4 identifiers, one or many at a time, entirely in your browser.",
      },
      { property: "og:title", content: "UUID v4 Generator — a2zutil.dev" },
      {
        property: "og:description",
        content: "Generate random UUID v4 identifiers, free and private.",
      },
      { property: "og:url", content: `${match.context.origin}/uuid-generator` },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: `${match.context.origin}/uuid-generator` }],
  }),
  component: UuidGeneratorPage,
});

function UuidGeneratorPage() {
  const [uuids, setUuids] = useState<string[]>([]);
  const [uuidCount, setUuidCount] = useState(1);

  return (
    <>
      <ToolTabs tabs={textToolTabs} />
      <AdRailLayout>
        <ToolHero
          title="UUID v4 Generator"
          tagline="Generate cryptographically random UUID v4 identifiers — one or many at a time — entirely in your browser."
        />

        <section className="mx-auto max-w-6xl px-4 py-8">
          <HowToUse
            steps={[
              "Choose how many you need — 1, 5, 10 or 25.",
              "Press Generate.",
              "Copy a single UUID with its button, or press Copy all for the whole list.",
            ]}
          />

          <div className="card-surface mt-4 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <Button onClick={() => setUuids(Array.from({ length: uuidCount }, () => uuidV4()))}>
                <RefreshCw /> Generate
              </Button>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <label htmlFor="count">How many</label>
                <select
                  id="count"
                  value={uuidCount}
                  onChange={(e) => setUuidCount(Number(e.target.value))}
                  className="h-8 rounded-md border border-input bg-surface px-2 text-sm text-foreground"
                >
                  {[1, 5, 10, 25].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>
              <CopyButton value={uuids.join("\n")} label="Copy all" />
              <Button variant="ghost" onClick={() => setUuids([])}>
                Clear
              </Button>
            </div>
            <div className="mt-4 space-y-2">
              {uuids.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Press Generate to create cryptographically random UUID v4 identifiers.
                </p>
              ) : (
                uuids.map((u) => (
                  <div
                    key={u}
                    className="flex items-center justify-between gap-3 rounded-md bg-background px-3 py-2"
                  >
                    <code className="min-w-0 truncate font-mono text-sm">{u}</code>
                    <CopyButton value={u} label="" />
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        <AdBanner wide />

        <ContentSection title="What is a UUID v4?">
          <p>
            A UUID (Universally Unique Identifier) is a 128-bit value formatted as 32 hex digits in
            five groups, like <code>f47ac10b-58cc-4372-a567-0e02b2c3d479</code>. Version 4 sets 122
            of those bits from a random source, with the remaining 6 fixed to mark it as version 4
            per the RFC — which means two UUID v4 values colliding by chance is astronomically
            unlikely, close enough to impossible for any practical purpose.
          </p>
        </ContentSection>

        <ContentSection title="Why use this tool">
          <p>
            Everything happens in your browser — nothing is sent anywhere, and every UUID comes from
            the platform&apos;s cryptographic random source (<code>crypto.randomUUID</code> or{" "}
            <code>crypto.getRandomValues</code>), not <code>Math.random</code>. That matters if the
            identifier will ever be used as anything more sensitive than a display label —{" "}
            <code>Math.random</code>-derived IDs are predictable enough to be guessed, which a
            CSPRNG-backed UUID v4 is specifically designed not to be.
          </p>
          <p>
            Generating several at once is useful for seeding test fixtures, populating a mock
            dataset, or grabbing a batch of message keys without round-tripping to a script each
            time.
          </p>
        </ContentSection>

        <ContentSection title="UUID v4 gotchas">
          <h3 className="text-base font-semibold text-foreground">UUID v4 vs. UUID v7</h3>
          <p>
            Because every bit is random, UUID v4 values don&apos;t sort chronologically and compress
            poorly in a database index — inserting them as a primary key causes random-order page
            splits that hurt write performance at scale. UUID v7 exists specifically to fix this: it
            leads with a timestamp so values sort in creation order while staying globally unique.
            This tool only generates v4; if insertion order matters for your use case, look for a v7
            generator instead.
          </p>
          <h3 className="text-base font-semibold text-foreground">
            Not a substitute for a secret token
          </h3>
          <p>
            A UUID being unpredictable and a UUID being secret are different properties. UUID v4 is
            designed so that generating two by chance won&apos;t collide, not so that a third party
            can&apos;t enumerate or replay one — don&apos;t use a bare UUID as a password-reset
            token, an API key, or anything else that needs to resist a targeted guess, without
            additional signing or a dedicated secret-token generator.
          </p>
          <h3 className="text-base font-semibold text-foreground">Version and variant bits</h3>
          <p>
            The <code>4</code> at the start of the third group (<code>4372</code> in the example
            above) marks the UUID version, and the leading bits of the fourth group are fixed to
            mark the RFC 4122 variant — both are set automatically here and aren&apos;t part of the
            random payload, so don&apos;t assume all 128 bits are unpredictable when reasoning about
            collision odds.
          </p>
        </ContentSection>

        <RelatedTools
          exclude="/uuid-generator"
          related={["/case-converter", "/base64-encode-decode", "/find-replace"]}
        />

        <AdBanner />

        <FaqSection
          title="UUID v4 generator FAQ"
          items={[
            {
              q: "Is my data sent anywhere?",
              a: "No. UUIDs are generated entirely in your browser.",
            },
            {
              q: "Are the UUIDs safe to use as identifiers?",
              a: "Yes. They are version 4 UUIDs generated from your browser's cryptographic random number generator, so collisions are practically impossible.",
            },
            {
              q: "Can I generate several UUIDs at once?",
              a: "Yes — pick 1, 5, 10 or 25 and copy them individually or all at once.",
            },
            {
              q: "Should I use UUID v4 as a database primary key?",
              a: "It works, but random ordering hurts index write performance at scale — UUID v7 (time-ordered) is usually the better choice for that specific case. This tool generates v4 only.",
            },
            {
              q: "Can I use a UUID as a secret token, like a password-reset link?",
              a: "Not on its own. Unpredictability and secrecy are different guarantees — a UUID resists accidental collision, not a targeted guess. Sign or wrap it if it needs to resist an attacker.",
            },
          ]}
        />

        <AdBanner />
      </AdRailLayout>
    </>
  );
}
