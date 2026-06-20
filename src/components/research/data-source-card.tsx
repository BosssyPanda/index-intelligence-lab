import type { MethodologyDataSource } from "@/lib/methodology";

type DataSourceCardProps = {
  source: MethodologyDataSource;
};

export function DataSourceCard({ source }: DataSourceCardProps) {
  return (
    <article className="rounded-lg border border-border bg-surface p-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold">{source.name}</h3>
          <p className="mt-1 text-sm text-muted">{source.publisher}</p>
        </div>
        <span className="w-fit rounded border border-accent/30 bg-accent-soft px-2 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-accent">
          {source.sourceType}
        </span>
      </div>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-muted">Access type</dt>
          <dd className="mt-1">{source.accessType}</dd>
        </div>
        <div>
          <dt className="text-muted">Reliability tier</dt>
          <dd className="mt-1">{source.reliabilityTier}</dd>
        </div>
        <div>
          <dt className="text-muted">Citation label</dt>
          <dd className="mt-1 font-mono text-xs text-accent">
            {source.citationLabel}
          </dd>
        </div>
        <div>
          <dt className="text-muted">Source URL</dt>
          <dd className="mt-1">
            {source.url ? (
              <a className="text-accent underline" href={source.url}>
                Source link
              </a>
            ) : (
              "Not provided"
            )}
          </dd>
        </div>
      </dl>
      <div className="mt-4 border-t border-border pt-4">
        <p className="text-sm leading-6 text-muted">{source.licenseNote}</p>
        <p className="mt-2 text-sm leading-6 text-muted">
          {source.limitationNote}
        </p>
      </div>
    </article>
  );
}
