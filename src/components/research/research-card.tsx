import Link from "next/link";
import { ResearchPanel } from "@/components/design/research-panel";
import type { ResearchPost } from "@/lib/research";
import { RelatedToolLinks } from "@/components/research/related-tool-links";
import { ResearchStatusBadge } from "@/components/research/research-status-badge";

type ResearchCardProps = {
  post: ResearchPost;
};

export function ResearchCard({ post }: ResearchCardProps) {
  return (
    <ResearchPanel
      as="article"
      tone="elevated"
      className="flex min-h-80 flex-col justify-between gap-6 transition duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-[var(--shadow-lift)]"
    >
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
              className="rounded-[var(--radius-sm)] border border-border bg-surface-2 px-2 py-1 text-xs text-muted"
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
        <p className="rounded-[var(--radius-md)] border border-warning/35 bg-[var(--warning-soft)] p-3 text-xs leading-5 text-muted">
          {post.limitationNote}
        </p>
      </div>
      <Link
        href={`/research/${post.slug}`}
        aria-label={`Read research note: ${post.title}`}
        className="w-fit border border-accent/35 bg-accent-soft px-3 py-2 text-sm font-medium text-accent transition hover:border-accent hover:bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        Read research note
      </Link>
    </ResearchPanel>
  );
}
