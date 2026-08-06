import { Link } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export function ToolHero({
  title,
  tagline,
  children,
}: {
  title: string;
  tagline: string;
  children?: ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: title,
    description: tagline,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };

  return (
    <div className="border-b border-border">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="mx-auto max-w-6xl px-4 pt-10 pb-6">
        <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">{tagline}</p>
        <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-xs text-muted-foreground">
          {!title.toLowerCase().includes("bin") && (
            <>
              <ShieldCheck className="size-4 text-primary" />
              Runs entirely in your browser — nothing is sent to our servers.
            </>
          )}
        </p>
        {children}
      </div>
    </div>
  );
}

export function ToolJsonLd({ name, description }: { name: string; description: string }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name,
    description,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}

export function ContentSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-border py-10">
      <div className="mx-auto max-w-3xl px-4">
        <h2 className="text-xl font-semibold sm:text-2xl">{title}</h2>
        <div className="mt-4 space-y-4 text-sm leading-relaxed text-muted-foreground">
          {children}
        </div>
      </div>
    </section>
  );
}

export function FaqSection({
  items,
  title = "Frequently asked questions",
}: {
  items: { q: string; a: string }[];
  title?: string;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <section className="border-t border-border py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="mx-auto max-w-3xl px-4">
        <h2 className="text-xl font-semibold sm:text-2xl">{title}</h2>
        <Accordion type="single" collapsible className="mt-4">
          {items.map((item) => (
            <AccordionItem key={item.q} value={item.q}>
              <AccordionTrigger className="text-left text-sm font-medium">
                {item.q}
              </AccordionTrigger>
              <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                {item.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

const allTools = [
  {
    to: "/json-formatter",
    label: "JSON Formatter",
    desc: "Format, minify, validate and escape JSON.",
  },
  {
    to: "/sql-formatter",
    label: "SQL Formatter",
    desc: "Indent queries with keyword casing options.",
  },
  {
    to: "/string-id-formatter",
    label: "String & ID Formatter",
    desc: "Case conversion, Base64, URL encoding, UUIDs.",
  },
  {
    to: "/text-transform",
    label: "Text Transform",
    desc: "Lines to delimited list and back, with trim, dedupe and sort.",
  },
  {
    to: "/json-csv-converter",
    label: "JSON ↔ CSV Converter",
    desc: "Convert a JSON array of objects to CSV, or back.",
  },
  {
    to: "/json-compare",
    label: "JSON Compare",
    desc: "Diff two JSON documents, path by path.",
  },
  {
    to: "/bin-checker",
    label: "BIN Checker",
    desc: "Card issuer lookup from a BIN/IIN.",
  },
  {
    to: "/temp-email",
    label: "Temporary Email",
    desc: "A disposable inbox for live-testing incoming mail.",
  },
  { to: "/webhook-receiver", label: "Webhook", desc: "Inspect live webhook deliveries." },
] as const;

export function RelatedTools({ exclude }: { exclude?: string }) {
  return (
    <section className="border-t border-border py-10">
      <div className="mx-auto max-w-3xl px-4">
        <h2 className="text-xl font-semibold sm:text-2xl">Related tools</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {allTools
            .filter((t) => t.to !== exclude)
            .map((t) => (
              <Link
                key={t.to}
                to={t.to}
                className="card-surface p-4 transition-colors hover:border-primary"
              >
                <p className="font-medium">{t.label}</p>
                <p className="mt-1 text-sm text-muted-foreground">{t.desc}</p>
              </Link>
            ))}
        </div>
      </div>
    </section>
  );
}
