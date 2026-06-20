import Link from "next/link";
import type { ResearchPost } from "@/lib/research";
import { RelatedToolLinks } from "@/components/research/related-tool-links";
import { ResearchStatusBadge } from "@/components/research/research-status-badge";

type ResearchCardProps = {
  post: ResearchPost;
};

export function ResearchCard({ post }: ResearchCardProps) {
  return (
    <article className="flex min-h-80 flex-col justify-between gap-6 rounded-lg border border-border bg-surface p-5">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <ResearchStatusBadge status={post.status} />
          <span className="font-mono text-xs uppercase tracking-[0.16em] text-muted">
            {post.date} · {post.readingTime}
          </span>
        </div>
        <div>
          <h2 className="text-xl font-semibold tracking-normal">
            {post.title}
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted">{post.summary}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="rounded border border-border bg-surface-2 px-2 py-1 text-xs text-muted"
            >
              {tag}
            </span>
          ))}
        </div>
        <div>
          <p className="mb-2 font-mono text-xs uppercase tracking-[0.16em] text-muted">
            Related tool
          </p>
          <RelatedToolLinks tools={post.relatedTools} />
        </div>
        <p className="rounded border border-warning/40 bg-warning/10 p-3 text-xs leading-5 text-muted">
          {post.limitationNote}
        </p>
      </div>
      <Link
        href={`/research/${post.slug}`}
        aria-label={`Read research note: ${post.title}`}
        className="w-fit rounded border border-accent/40 bg-accent-soft px-3 py-2 text-sm font-medium text-accent transition hover:bg-accent-soft/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        Read research note
      </Link>
    </article>
  );
}
