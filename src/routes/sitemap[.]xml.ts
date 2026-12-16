import { createFileRoute } from "@tanstack/react-router";
import { isRouteEnabled } from "@/lib/feature-flags";
import { visibleBlogPosts } from "@/lib/blog-posts";

// lastmod reflects when each page's content was last meaningfully changed —
// update it by hand alongside content edits to that route (blog posts pull
// theirs from `publishedAt` instead, since that's already tracked per-post).
const routes = [
  { path: "/", changefreq: "weekly", priority: "1.0", lastmod: "2026-08-06" },
  { path: "/tools", changefreq: "weekly", priority: "0.9", lastmod: "2026-10-09" },
  { path: "/play", changefreq: "weekly", priority: "0.8", lastmod: "2026-10-09" },
  { path: "/json-formatter", changefreq: "monthly", priority: "0.9", lastmod: "2026-08-06" },
  { path: "/json-csv-converter", changefreq: "monthly", priority: "0.9", lastmod: "2026-08-06" },
  { path: "/json-compare", changefreq: "monthly", priority: "0.9", lastmod: "2026-08-06" },
  { path: "/sql-formatter", changefreq: "monthly", priority: "0.9", lastmod: "2026-08-06" },
  { path: "/case-converter", changefreq: "monthly", priority: "0.9", lastmod: "2026-08-07" },
  { path: "/base64-encode-decode", changefreq: "monthly", priority: "0.9", lastmod: "2026-08-07" },
  { path: "/url-encoder-decoder", changefreq: "monthly", priority: "0.9", lastmod: "2026-08-07" },
  { path: "/uuid-generator", changefreq: "monthly", priority: "0.9", lastmod: "2026-08-07" },
  { path: "/text-transform", changefreq: "monthly", priority: "0.9", lastmod: "2026-08-06" },
  { path: "/find-replace", changefreq: "monthly", priority: "0.9", lastmod: "2026-08-07" },
  { path: "/bin-checker", changefreq: "monthly", priority: "0.9", lastmod: "2026-08-06" },
  { path: "/temp-email", changefreq: "monthly", priority: "0.9", lastmod: "2026-08-06" },
  { path: "/webhook", changefreq: "monthly", priority: "0.9", lastmod: "2026-08-06" },
  { path: "/blog", changefreq: "weekly", priority: "0.7", lastmod: "2026-08-06" },
  { path: "/faq", changefreq: "monthly", priority: "0.5", lastmod: "2026-08-06" },
  { path: "/about", changefreq: "monthly", priority: "0.5", lastmod: "2026-08-06" },
  { path: "/contact", changefreq: "yearly", priority: "0.3", lastmod: "2026-08-06" },
  { path: "/privacy", changefreq: "yearly", priority: "0.3", lastmod: "2026-08-06" },
  { path: "/terms", changefreq: "yearly", priority: "0.3", lastmod: "2026-08-06" },
  ...visibleBlogPosts.map((post) => ({
    path: `/blog/${post.slug}`,
    changefreq: "monthly" as const,
    priority: "0.6",
    lastmod: post.publishedAt,
  })),
];

function buildSitemap(origin: string): string {
  const urls = routes
    .filter((r) => isRouteEnabled(r.path))
    .map(
      (r) =>
        `<url><loc>${origin}${r.path}</loc><lastmod>${r.lastmod}</lastmod><changefreq>${r.changefreq}</changefreq><priority>${r.priority}</priority></url>`,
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
