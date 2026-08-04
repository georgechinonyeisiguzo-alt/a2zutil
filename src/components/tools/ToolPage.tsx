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
  return (
    <div className="border-b border-border">
      <div className="mx-auto max-w-6xl px-4 pt-10 pb-6">
        <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">{tagline}</p>
        <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-xs text-muted-foreground">
          <ShieldCheck className="size-4 text-primary" />
          Runs entirely in your browser — nothing is sent to our servers.
        </p>
        {children}
      </div>
    </div>
  );
}

export function ContentSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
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
  return (
    <section className="border-t border-border py-10">
      <div className="mx-auto max-w-3xl px-4">
        <h2 className="text-xl font-semibold sm:text-2xl">{title}</h2>
        <Accordion type="single" collapsible className="mt-4">
          {items.map((item) => (
            <AccordionItem key={item.q} value={item.q}>
              <AccordionTrigger className="text-left text-sm font-medium">{item.q}</AccordionTrigger>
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
  { to: "/json-formatter", label: "JSON Formatter", desc: "Format, minify, validate and escape JSON." },
  { to: "/sql-formatter", label: "SQL Formatter", desc: "Indent queries with keyword casing options." },
  {
    to: "/string-id-formatter",
    label: "String & ID Formatter",
    desc: "Case conversion, Base64, URL encoding, UUIDs.",
  },
  { to: "/webhook-receiver", label: "Webhook Receiver", desc: "Inspect live webhook deliveries." },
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
