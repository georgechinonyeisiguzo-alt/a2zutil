import { createFileRoute } from "@tanstack/react-router";
import { isRouteEnabled } from "@/lib/feature-flags";
import { visibleBlogPosts } from "@/lib/blog-posts";

const routes = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/json-formatter", changefreq: "monthly", priority: "0.9" },
  { path: "/sql-formatter", changefreq: "monthly", priority: "0.9" },
  { path: "/string-id-formatter", changefreq: "monthly", priority: "0.9" },
  { path: "/text-transform", changefreq: "monthly", priority: "0.9" },
  { path: "/json-csv-converter", changefreq: "monthly", priority: "0.9" },
  { path: "/json-compare", changefreq: "monthly", priority: "0.9" },
  { path: "/bin-checker", changefreq: "monthly", priority: "0.9" },
  { path: "/temp-email", changefreq: "monthly", priority: "0.9" },
  { path: "/webhook-receiver", changefreq: "monthly", priority: "0.9" },
  { path: "/blog", changefreq: "weekly", priority: "0.7" },
  { path: "/faq", changefreq: "monthly", priority: "0.5" },
  { path: "/about", changefreq: "monthly", priority: "0.5" },
  { path: "/contact", changefreq: "yearly", priority: "0.3" },
  { path: "/privacy", changefreq: "yearly", priority: "0.3" },
  { path: "/terms", changefreq: "yearly", priority: "0.3" },
  ...visibleBlogPosts.map((post) => ({
    path: `/blog/${post.slug}`,
    changefreq: "monthly" as const,
    priority: "0.6",
  })),
];

function buildSitemap(origin: string): string {
  const urls = routes
    .filter((r) => isRouteEnabled(r.path))
    .map(
      (r) =>
        `<url><loc>${origin}${r.path}</loc><changefreq>${r.changefreq}</changefreq><priority>${r.priority}</priority></url>`,
    )
    .join("");
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`;
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: ({ request }) =>
        new Response(buildSitemap(new URL(request.url).origin), {
          headers: { "content-type": "application/xml; charset=utf-8" },
        }),
    },
  },
});
