import type { MethodologyDataSource } from "@/lib/methodology";
import { DataTableFrame } from "@/components/design/data-table-frame";
import { DataSourceCard } from "@/components/research/data-source-card";
import { LimitationBox } from "@/components/research/limitation-box";

type DataSourceTableProps = {
  sources: MethodologyDataSource[];
};

export function DataSourceTable({ sources }: DataSourceTableProps) {
  if (sources.length === 0) {
    return (
      <LimitationBox
        tone="warning"
        title="Source registry unavailable"
        body="No methodology sources were returned. Phase 2 seed data may not have been run, or local database access may be unavailable."
      />
    );
  }

  return (
    <div className="space-y-5">
      <DataTableFrame className="hidden lg:block" minWidth="1180px">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="bg-surface-2 text-xs uppercase tracking-[0.16em] text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Publisher</th>
              <th className="px-4 py-3 font-medium">Source type</th>
              <th className="px-4 py-3 font-medium">Access</th>
              <th className="px-4 py-3 font-medium">Reliability</th>
              <th className="px-4 py-3 font-medium">Citation</th>
              <th className="px-4 py-3 font-medium">URL</th>
              <th className="px-4 py-3 font-medium">License note</th>
              <th className="px-4 py-3 font-medium">Limitation note</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {sources.map((source) => (
              <tr key={source.id} className="align-top">
                <td className="px-4 py-4 font-medium">{source.name}</td>
                <td className="px-4 py-4 text-muted">{source.publisher}</td>
                <td className="px-4 py-4 font-mono text-xs text-accent">
                  {source.sourceType}
                </td>
                <td className="px-4 py-4 text-muted">{source.accessType}</td>
                <td className="px-4 py-4 text-muted">
                  {source.reliabilityTier}
                </td>
                <td className="px-4 py-4 font-mono text-xs">
                  {source.citationLabel}
                </td>
                <td className="px-4 py-4">
                  {source.url ? (
                    <a className="text-accent underline" href={source.url}>
                      Link
                    </a>
                  ) : (
                    <span className="text-muted">Not provided</span>
                  )}
                </td>
                <td className="max-w-[260px] px-4 py-4 text-muted">
                  {source.licenseNote}
                </td>
                <td className="max-w-[300px] px-4 py-4 text-muted">
                  {source.limitationNote}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </DataTableFrame>
      <div className="grid gap-4 lg:hidden">
        {sources.map((source) => (
          <DataSourceCard key={source.id} source={source} />
        ))}
      </div>
    </div>
  );
}
