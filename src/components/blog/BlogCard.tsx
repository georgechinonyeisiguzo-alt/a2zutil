import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { BlogPost } from "@/lib/blog-posts";

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function BlogCard({ post }: { post: BlogPost }) {
  const meta = (
    <>
      <span className="inline-flex w-fit items-center rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
        {post.category}
      </span>
      <p className="mt-3 font-semibold leading-snug">{post.title}</p>
      <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{post.excerpt}</p>
      <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
        <span>
          {formatDate(post.publishedAt)} · {post.readingTime}
        </span>
        {post.source === "external" ? (
          <span className="inline-flex items-center gap-1 text-primary">
            Visit <ArrowUpRight className="size-3.5" />
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-primary">
            Read{" "}
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        )}
      </div>
    </>
  );

  const header = (
    <div className="flex h-32 items-center justify-center bg-muted/60 text-primary">
      <post.icon className="size-10" />
    </div>
  );

  if (post.source === "external" && post.externalUrl) {
    return (
      <a
        href={post.externalUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="card-surface group flex flex-col overflow-hidden p-0 transition-colors hover:border-primary"
      >
        {header}
        <div className="flex flex-1 flex-col p-5">{meta}</div>
      </a>
    );
  }

  return (
    <Link
      to="/blog/$slug"
      params={{ slug: post.slug }}
      className="card-surface group flex flex-col overflow-hidden p-0 transition-colors hover:border-primary"
    >
      {header}
      <div className="flex flex-1 flex-col p-5">{meta}</div>
    </Link>
  );
}
