import { createFileRoute } from "@tanstack/react-router";
import { BlogCard } from "@/components/blog/BlogCard";
import { AdBanner, AdRailLayout } from "@/components/ads/AdSlot";
import { visibleBlogPosts } from "@/lib/blog-posts";

export const Route = createFileRoute("/blog/")({
  head: ({ match }) => ({
    meta: [
      { title: "Blog — a2zutil.dev" },
      {
        name: "description",
        content:
          "Guides on JSON, SQL, webhooks and ID formats from a2zutil.dev, plus posts worth reading from around the web.",
      },
      { property: "og:title", content: "Blog — a2zutil.dev" },
      {
        property: "og:description",
        content: "Guides and roundups on JSON, SQL, webhooks and ID formats, from a2zutil.dev.",
      },
      { property: "og:url", content: `${match.context.origin}/blog` },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: `${match.context.origin}/blog` }],
  }),
  component: BlogIndexPage,
});

function BlogIndexPage() {
  const posts = [...visibleBlogPosts].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  );

  return (
    <AdRailLayout>
      <div className="border-b border-border">
        <div className="mx-auto max-w-6xl px-4 pt-12 pb-8">
          <h1 className="text-3xl font-bold sm:text-4xl">Latest from us and around the internet</h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Guides on the formats and tools people touch every day, written by the a2zutil.dev team.
          </p>
        </div>
      </div>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <BlogCard key={post.slug} post={post} />
          ))}
        </div>
      </section>

      <AdBanner wide />
    </AdRailLayout>
  );
}
