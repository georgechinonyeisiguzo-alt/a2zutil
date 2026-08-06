import { createFileRoute } from "@tanstack/react-router";

function buildRobots(origin: string): string {
  return `User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

User-agent: Twitterbot
Allow: /

User-agent: facebookexternalhit
Allow: /

User-agent: *
Allow: /

Sitemap: ${origin}/sitemap.xml
`;
}

export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: ({ request }) =>
        new Response(buildRobots(new URL(request.url).origin), {
          headers: { "content-type": "text/plain; charset=utf-8" },
        }),
    },
  },
});
