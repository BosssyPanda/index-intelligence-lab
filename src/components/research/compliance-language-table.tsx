import { DataTableFrame } from "@/components/design/data-table-frame";

type ComplianceLanguageRow = {
  banned: string;
  acceptable: string;
};

type ComplianceLanguageTableProps = {
  rows: ComplianceLanguageRow[];
};

export function ComplianceLanguageTable({ rows }: ComplianceLanguageTableProps) {
  return (
    <DataTableFrame minWidth="640px">
      <table className="min-w-full border-collapse text-left text-sm">
        <thead className="bg-surface-2 text-xs uppercase tracking-[0.16em] text-muted">
          <tr>
            <th className="px-4 py-3 font-medium">Banned language</th>
            <th className="px-4 py-3 font-medium">Acceptable language</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row) => (
            <tr key={`${row.banned}-${row.acceptable}`}>
              <td className="px-4 py-4 font-mono text-xs text-warning">
                {row.banned}
              </td>
              <td className="px-4 py-4 text-muted">{row.acceptable}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </DataTableFrame>
  );
}
