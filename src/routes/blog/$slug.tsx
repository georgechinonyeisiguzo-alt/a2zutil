import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { BlogCard } from "@/components/blog/BlogCard";
import { AdBanner, AdRailLayout } from "@/components/ads/AdSlot";
import { getBlogPostBySlug, visibleBlogPosts } from "@/lib/blog-posts";

export const Route = createFileRoute("/blog/$slug")({
  loader: ({ params }) => {
    const post = getBlogPostBySlug(params.slug);
    if (!post) throw notFound();
    // Loader data is serialized for client hydration — `icon` is a component
    // reference and can't cross that boundary, and this page doesn't render it.
    const { icon: _icon, ...serializablePost } = post;
    return serializablePost;
  },
  head: ({ loaderData, match }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.title} — a2zutil.dev Blog` },
          { name: "description", content: loaderData.excerpt },
          { property: "og:title", content: loaderData.title },
          { property: "og:description", content: loaderData.excerpt },
          { property: "og:url", content: `${match.context.origin}/blog/${loaderData.slug}` },
          { property: "og:type", content: "article" },
        ]
      : [],
    links: loaderData
      ? [{ rel: "canonical", href: `${match.context.origin}/blog/${loaderData.slug}` }]
      : [],
  }),
  component: BlogPostPage,
});

function BlogPostPage() {
  const post = Route.useLoaderData();
  const related = visibleBlogPosts.filter((p) => p.slug !== post.slug).slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt,
    author: { "@type": "Organization", name: "a2zutil.dev" },
  };

  return (
    <AdRailLayout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="border-b border-border">
        <div className="mx-auto max-w-3xl px-4 pt-12 pb-8">
          <Link
            to="/blog"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" /> Back to blog
          </Link>
          <span className="mt-6 inline-flex w-fit items-center rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
            {post.category}
          </span>
          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{post.title}</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            {new Date(post.publishedAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}{" "}
            · {post.readingTime}
          </p>
        </div>
      </div>

      <section className="border-t border-border py-10">
        <div className="mx-auto max-w-3xl space-y-4 px-4 text-sm leading-relaxed text-muted-foreground">
          {post.body?.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>
      </section>

      <AdBanner wide />

      {related.length > 0 ? (
        <section className="border-t border-border py-14">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="text-2xl font-semibold">More from the blog</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <BlogCard key={p.slug} post={p} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </AdRailLayout>
  );
}
