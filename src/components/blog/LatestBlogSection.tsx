import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { BlogCard } from "@/components/blog/BlogCard";
import { getLatestBlogPosts, type BlogPost } from "@/lib/blog-posts";

/** Full-width, reusable 3-card blog grid. Drop it on any page — defaults to the 3 latest posts. */
export function LatestBlogSection({
  posts = getLatestBlogPosts(3),
  title = "Latest from us and around the internet",
  showSeeAll = true,
}: {
  posts?: BlogPost[];
  title?: string;
  showSeeAll?: boolean;
}) {
  if (posts.length === 0) return null;

  return (
    <section className="border-t border-border py-14">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-2xl font-semibold">{title}</h2>
          {showSeeAll ? (
            <Link
              to="/blog"
              className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary hover:opacity-90"
            >
              See all <ArrowRight className="size-3.5" />
            </Link>
          ) : null}
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <BlogCard key={post.slug} post={post} />
          ))}
        </div>
      </div>
    </section>
  );
}
