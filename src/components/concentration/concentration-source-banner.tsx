import type { ConcentrationDashboardData } from "@/lib/concentration-data";
import { ETF_PROXY_SNAPSHOT_LABEL } from "@/lib/data-policy";

type ConcentrationSourceBannerProps = {
  data: ConcentrationDashboardData;
};

export function ConcentrationSourceBanner({
  data,
}: ConcentrationSourceBannerProps) {
  const flags = [
    data.source.isSynthetic ? "Synthetic dataset" : "Database snapshot",
    data.source.isProxyData ? "Proxy snapshot" : "Not proxy data",
    data.source.isOfficialIndexData
      ? "Official-data flag present"
      : "Not official index data",
  ];

  return (
    <section className="rounded-lg border border-border bg-surface p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
            Source and limitation
          </p>
          <h2 className="mt-3 text-xl font-semibold">{data.source.name}</h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            {data.source.limitationNote}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {flags.map((flag) => (
            <span
              key={flag}
              className="rounded border border-accent/30 bg-accent-soft px-2 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-accent"
            >
              {flag}
            </span>
          ))}
        </div>
      </div>
      {data.provenanceWarnings.length > 0 ? (
        <div className="mt-5 rounded border border-warning/40 bg-warning/10 p-4">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-warning">
            Provenance review warning
          </p>
          <ul className="mt-2 list-inside list-disc text-sm leading-6 text-muted">
            {data.provenanceWarnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {data.source.isProxyData ? (
        <div className="mt-5 rounded border border-warning/40 bg-warning/10 p-4 text-sm leading-6 text-muted">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-warning">
            ETF proxy caveat
          </p>
          <p className="mt-2">{ETF_PROXY_SNAPSHOT_LABEL}</p>
          <p className="mt-2">
            Proxy holdings may differ from official index composition because
            of sampling, cash, derivatives, timing, corporate actions, fund
            operations, and disclosure lag.
          </p>
        </div>
      ) : null}
      <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <dt className="text-muted">Source type</dt>
          <dd className="mt-1 font-mono text-xs">{data.source.sourceType}</dd>
        </div>
        <div>
          <dt className="text-muted">Citation label</dt>
          <dd className="mt-1 font-mono text-xs text-accent">
            {data.source.citationLabel}
          </dd>
        </div>
        <div>
          <dt className="text-muted">Snapshot date</dt>
          <dd className="mt-1">{data.source.snapshotDate}</dd>
        </div>
        <div>
          <dt className="text-muted">Import date</dt>
          <dd className="mt-1">{data.source.importDate}</dd>
        </div>
        <div>
          <dt className="text-muted">Publisher</dt>
          <dd className="mt-1">{data.source.publisher}</dd>
        </div>
        <div>
          <dt className="text-muted">Reliability tier</dt>
          <dd className="mt-1">{data.source.reliabilityTier}</dd>
        </div>
        <div>
          <dt className="text-muted">Access type</dt>
          <dd className="mt-1">{data.source.accessType}</dd>
        </div>
        <div>
          <dt className="text-muted">Source URL</dt>
          <dd className="mt-1">
            {data.source.url ? (
              <a className="text-accent underline" href={data.source.url}>
                Source link
              </a>
            ) : (
              "Not provided"
            )}
          </dd>
        </div>
      </dl>
      <div className="mt-5 border-t border-border pt-4 text-sm leading-6 text-muted">
        <p>{data.source.licenseNote}</p>
        {data.source.sourceLimitationNote !== data.source.limitationNote ? (
          <p className="mt-2">{data.source.sourceLimitationNote}</p>
        ) : null}
      </div>
    </section>
  );
}
