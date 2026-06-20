import { DataTableFrame } from "@/components/design/data-table-frame";
import { ResearchPanel } from "@/components/design/research-panel";
import type {
  ConcentrationDashboardData,
  ConcentrationHolding,
} from "@/lib/concentration-data";
import { formatPercent } from "@/components/concentration/format";
import { ConcentrationProvenanceNote } from "@/components/concentration/concentration-provenance-note";

type TopHoldingsTableProps = {
  holdings: ConcentrationHolding[];
  data: ConcentrationDashboardData;
};

export function TopHoldingsTable({
  holdings,
  data,
}: TopHoldingsTableProps) {
  const visibleHoldings = holdings.slice(0, 20);
  const hiddenCount = Math.max(holdings.length - visibleHoldings.length, 0);

  return (
    <ResearchPanel>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="iil-eyebrow text-accent">
            Top holdings table
          </p>
          <h2 className="mt-3 text-xl font-semibold">Largest rows by weight</h2>
        </div>
        {data.isSynthetic ? (
          <span className="w-fit rounded border border-warning/35 bg-[var(--warning-soft)] px-2 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-warning">
            Synthetic demo values
          </span>
        ) : null}
      </div>
      <div className="mt-4">
        <ConcentrationProvenanceNote
          source={data.source}
          statusLabel={data.statusLabel}
        />
      </div>
      <DataTableFrame className="mt-5" minWidth="760px">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="border-b border-border text-xs uppercase tracking-[0.16em] text-muted">
            <tr>
              <th className="px-3 py-3 font-medium">Rank</th>
              <th className="px-3 py-3 font-medium">Ticker</th>
              <th className="px-3 py-3 font-medium">Company name</th>
              <th className="px-3 py-3 font-medium">Sector</th>
              <th className="px-3 py-3 text-right font-medium">Weight</th>
              <th className="px-3 py-3 text-right font-medium">
                Cumulative weight
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {visibleHoldings.map((holding) => (
              <tr key={holding.ticker}>
                <td className="px-3 py-3 font-mono text-xs">
                  {holding.rank}
                </td>
                <td className="px-3 py-3 font-mono text-xs text-accent">
                  {holding.ticker}
                </td>
                <td className="px-3 py-3">{holding.companyName}</td>
                <td className="px-3 py-3 text-muted">
                  {holding.sector ?? "Not available"}
                </td>
                <td className="px-3 py-3 text-right font-mono text-xs">
                  {formatPercent(holding.weight, 2)}
                </td>
                <td className="px-3 py-3 text-right font-mono text-xs">
                  {formatPercent(holding.cumulativeWeight, 2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </DataTableFrame>
      {hiddenCount > 0 ? (
        <p className="mt-4 text-sm leading-6 text-muted">
          Showing top 20 of {holdings.length} rows. Remaining rows are included
          in formula calculations but not shown in this compact table.
        </p>
      ) : null}
    </ResearchPanel>
  );
}
