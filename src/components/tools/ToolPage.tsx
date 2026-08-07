import { Link } from "@tanstack/react-router";
import { ChevronRight, ShieldCheck } from "lucide-react";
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
    applicationCategory: "UtilitiesApplication",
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
    applicationCategory: "UtilitiesApplication",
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

/**
 * Collapsed by default, native <details> so the steps stay in the DOM (and
 * crawlable) even unopened — placed right under a tool's controls, since the
 * full write-up buried at the bottom of the page goes mostly unread.
 */
export function HowToUse({ steps }: { steps: ReactNode[] }) {
  return (
    <details className="group mt-4 rounded-md border border-border bg-surface px-3 py-2 text-sm">
      <summary className="flex cursor-pointer list-none items-center gap-1.5 font-medium text-foreground [&::-webkit-details-marker]:hidden">
        <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-90" />
        How to use it
      </summary>
      <ol className="mt-2 list-decimal space-y-1.5 pl-6 text-muted-foreground">
        {steps.map((step, i) => (
          <li key={i}>{step}</li>
        ))}
      </ol>
    </details>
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
    desc: "Format, minify and validate JSON, with auto-repair for common invalid JSON.",
  },
  {
    to: "/json-csv-converter",
    label: "JSON ↔ CSV",
    desc: "Convert a JSON array of objects to CSV, or back.",
  },
  {
    to: "/json-compare",
    label: "JSON Compare",
    desc: "Diff two JSON documents, path by path.",
  },
  {
    to: "/sql-formatter",
    label: "SQL Formatter",
    desc: "Indent queries with keyword casing options.",
  },
  {
    to: "/case-converter",
    label: "Case Converter",
    desc: "camelCase, snake_case, kebab-case, PascalCase and more, all at once.",
  },
  {
    to: "/base64-encode-decode",
    label: "Base64 Encoder / Decoder",
    desc: "Encode or decode Base64, including the URL-safe alphabet.",
  },
  {
    to: "/url-encoder-decoder",
    label: "URL Encoder / Decoder",
    desc: "Percent-encode or decode a URL component.",
  },
  {
    to: "/uuid-generator",
    label: "UUID v4 Generator",
    desc: "Generate one or many cryptographically random UUID v4s.",
  },
  {
    to: "/text-transform",
    label: "Text Transform",
    desc: "Lines to a delimited list, and back.",
  },
  {
    to: "/find-replace",
    label: "Find & Replace",
    desc: "Regex, whole-word and case-sensitive search and replace, in place.",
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
  { to: "/webhook", label: "Webhook", desc: "Inspect live webhook deliveries." },
] as const;

export function RelatedTools({
  exclude,
  related,
}: {
  exclude?: string;
  /** Paths of the tools most relevant to the current page, shown first. */
  related?: string[];
}) {
  const items = allTools.filter((t) => t.to !== exclude);
  if (related) {
    items.sort((a, b) => {
      const ai = related.indexOf(a.to);
      const bi = related.indexOf(b.to);
      return (ai === -1 ? related.length : ai) - (bi === -1 ? related.length : bi);
    });
  }

  return (
    <section className="border-t border-border py-10">
      <div className="mx-auto max-w-3xl px-4">
        <h2 className="text-xl font-semibold sm:text-2xl">Related tools</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {items.map((t) => (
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
