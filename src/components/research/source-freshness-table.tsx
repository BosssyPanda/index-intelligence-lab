import { DataTableFrame } from "@/components/design/data-table-frame";

type SourceFreshnessRow = {
  source: string;
  policy: string;
  limitation: string;
};

type SourceFreshnessTableProps = {
  rows: SourceFreshnessRow[];
};

export function SourceFreshnessTable({ rows }: SourceFreshnessTableProps) {
  return (
    <DataTableFrame minWidth="720px">
      <table className="min-w-full border-collapse text-left text-sm">
        <thead className="bg-surface-2 text-xs uppercase tracking-[0.16em] text-muted">
          <tr>
            <th className="px-4 py-3 font-medium">Source class</th>
            <th className="px-4 py-3 font-medium">Freshness policy</th>
            <th className="px-4 py-3 font-medium">Limitation</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row) => (
            <tr key={row.source} className="align-top">
              <td className="px-4 py-4 font-medium">{row.source}</td>
              <td className="px-4 py-4 text-muted">{row.policy}</td>
              <td className="px-4 py-4 text-muted">{row.limitation}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </DataTableFrame>
  );
}
