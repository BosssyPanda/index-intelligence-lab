import { calculateDrawdownImpact } from "@/lib/concentration";
import type { ConcentrationDashboardData } from "@/lib/concentration-data";
import { formatPercent } from "@/components/concentration/format";
import { ConcentrationProvenanceNote } from "@/components/concentration/concentration-provenance-note";

type DrawdownStressTableProps = {
  data: ConcentrationDashboardData;
};

const shocks = [-0.1, -0.2, -0.3];

export function DrawdownStressTable({ data }: DrawdownStressTableProps) {
  if (!data.canDisplayMetrics) {
    return (
      <section className="rounded-lg border border-warning/40 bg-warning/10 p-5">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-warning">
          Scenario stress
        </p>
        <h2 className="mt-3 text-xl font-semibold">
          Drawdown stress needs review
        </h2>
        <p className="mt-3 text-sm leading-6 text-muted">
          Scenario stress is blocked until the selected snapshot has valid
          decimal weights. This prevents invalid data from being converted into
          simplified impact estimates.
        </p>
        <div className="mt-4">
          <ConcentrationProvenanceNote
            source={data.source}
            statusLabel={data.statusLabel}
          />
        </div>
      </section>
    );
  }

  const rows = [
    { group: "Top 5 holdings", groupWeight: data.metrics.top5Weight },
    { group: "Top 10 holdings", groupWeight: data.metrics.top10Weight },
  ].flatMap((group) =>
    shocks.map((shock) => ({
      ...group,
      shock,
      impact: calculateDrawdownImpact(group.groupWeight, shock),
    })),
  );

  return (
    <section className="rounded-lg border border-border bg-surface p-5">
      <div className="max-w-3xl">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
          Scenario stress
        </p>
        <h2 className="mt-3 text-xl font-semibold">
          Drawdown stress scenarios
        </h2>
        <p className="mt-3 text-sm leading-6 text-muted">
          Simplified concentration stress using{" "}
          <span className="font-mono text-accent">
            estimated_index_impact = group_weight * negative_shock
          </span>
          . This is scenario analysis, not a prediction of market prices or
          fund activity.
        </p>
      </div>
      <div className="mt-4">
        <ConcentrationProvenanceNote
          source={data.source}
          statusLabel={data.statusLabel}
        />
      </div>
      <div className="mt-5 overflow-x-auto">
        <table className="min-w-[640px] border-collapse text-left text-sm">
          <thead className="border-b border-border text-xs uppercase tracking-[0.16em] text-muted">
            <tr>
              <th className="px-3 py-3 font-medium">Group</th>
              <th className="px-3 py-3 text-right font-medium">
                Group weight
              </th>
              <th className="px-3 py-3 text-right font-medium">
                Negative shock
              </th>
              <th className="px-3 py-3 text-right font-medium">
                Estimated index impact
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((row) => (
              <tr key={`${row.group}-${row.shock}`}>
                <td className="px-3 py-3">{row.group}</td>
                <td className="px-3 py-3 text-right font-mono text-xs">
                  {formatPercent(row.groupWeight, 1)}
                </td>
                <td className="px-3 py-3 text-right font-mono text-xs">
                  {formatPercent(row.shock, 0)}
                </td>
                <td className="px-3 py-3 text-right font-mono text-xs">
                  {formatPercent(row.impact, 1)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
