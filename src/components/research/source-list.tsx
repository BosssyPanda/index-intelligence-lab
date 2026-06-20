import type { ResearchSource } from "@/lib/research";
import { ResearchPanel } from "@/components/design/research-panel";
import { SourceBadge } from "@/components/design/source-badge";

type SourceListProps = {
  sources: ResearchSource[];
};

export function SourceList({ sources }: SourceListProps) {
  return (
    <ResearchPanel>
      <p className="font-mono text-xs uppercase tracking-[0.16em] text-accent">
        Sources
      </p>
      <h2 className="mt-3 text-xl font-semibold">Source list</h2>
      <div className="mt-5 grid gap-4">
        {sources.map((source) => (
          <article
            key={source.citationLabel}
            className="rounded-[var(--radius-md)] border border-border bg-surface-2 p-4"
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h3 className="break-words font-semibold">{source.title}</h3>
                <p className="mt-1 break-all font-mono text-xs text-accent">
                  {source.citationLabel}
                </p>
              </div>
              {source.url ? (
                <a
                  href={source.url}
                  aria-label={`Open source: ${source.title}`}
                  className="w-fit text-sm text-accent underline"
                >
                  Open source
                </a>
              ) : (
                <SourceBadge>URL unavailable</SourceBadge>
              )}
            </div>
            <p className="mt-3 text-sm leading-6 text-muted">
              Used for: {source.usedFor}
            </p>
            <dl className="mt-4 grid gap-3 text-xs text-muted sm:grid-cols-2">
              <div>
                <dt className="font-mono uppercase tracking-[0.14em] text-accent">
                  Publisher
                </dt>
                <dd className="mt-1">{source.publisher}</dd>
              </div>
              <div>
                <dt className="font-mono uppercase tracking-[0.14em] text-accent">
                  Source type
                </dt>
                <dd className="mt-1">{source.sourceType.replaceAll("_", " ")}</dd>
              </div>
              <div>
                <dt className="font-mono uppercase tracking-[0.14em] text-accent">
                  Document date
                </dt>
                <dd className="mt-1">
                  {source.documentDate ?? "Unavailable in local registry"}
                </dd>
              </div>
              <div>
                <dt className="font-mono uppercase tracking-[0.14em] text-accent">
                  Import date
                </dt>
                <dd className="mt-1">{source.importDate}</dd>
              </div>
            </dl>
          </article>
        ))}
      </div>
    </ResearchPanel>
  );
}
