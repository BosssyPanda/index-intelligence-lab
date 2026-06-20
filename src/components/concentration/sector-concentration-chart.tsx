"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ConcentrationDashboardData } from "@/lib/concentration-data";
import { formatPercent } from "@/components/concentration/format";
import { ConcentrationProvenanceNote } from "@/components/concentration/concentration-provenance-note";

type SectorConcentrationChartProps = {
  data: ConcentrationDashboardData;
};

export function SectorConcentrationChart({
  data,
}: SectorConcentrationChartProps) {
  if (!data.canDisplayMetrics) {
    return (
      <section className="rounded-lg border border-warning/40 bg-warning/10 p-5">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-warning">
          Sector concentration
        </p>
        <h2 className="mt-3 text-xl font-semibold">
          Sector concentration needs review
        </h2>
        <p className="mt-3 text-sm leading-6 text-muted">
          Sector concentration is blocked until the selected snapshot has valid
          decimal weights.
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

  if (data.sectors.length === 0) {
    return (
      <section className="rounded-lg border border-warning/40 bg-warning/10 p-5">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-warning">
          Sector concentration
        </p>
        <h2 className="mt-3 text-xl font-semibold">Sector data unavailable</h2>
        <p className="mt-3 text-sm leading-6 text-muted">
          This snapshot does not include sector fields. Sector concentration
          will appear when the selected snapshot includes sector data.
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

  return (
    <section className="rounded-lg border border-border bg-surface p-5">
      <h2 className="text-xl font-semibold">Sector concentration</h2>
      <p className="mt-2 text-sm leading-6 text-muted">
        Sector weights are grouped only when the snapshot includes sector
        labels. Missing sectors are not inferred.
      </p>
      <div className="mt-4">
        <ConcentrationProvenanceNote
          source={data.source}
          statusLabel={data.statusLabel}
        />
      </div>
      <div className="mt-5 h-72 min-h-72 w-full">
        <ResponsiveContainer width="100%" height={288} minWidth={0}>
          <BarChart data={data.sectors} margin={{ left: 0, right: 8 }}>
            <CartesianGrid stroke="rgba(143,161,181,0.18)" vertical={false} />
            <XAxis
              dataKey="sector"
              stroke="#8fa1b5"
              tickLine={false}
              interval={0}
              angle={-20}
              textAnchor="end"
              height={72}
            />
            <YAxis
              stroke="#8fa1b5"
              tickLine={false}
              tickFormatter={(value) => formatPercent(Number(value), 0)}
              label={{
                value: "% of basket",
                angle: -90,
                position: "insideLeft",
                fill: "#8fa1b5",
              }}
            />
            <Legend
              verticalAlign="top"
              align="right"
              formatter={() => "Sector weight (% of basket)"}
            />
            <Tooltip
              formatter={(value) => [
                formatPercent(Number(value), 2),
                "Sector weight (% of basket)",
              ]}
              contentStyle={{
                background: "#0f141c",
                border: "1px solid #263241",
                borderRadius: 8,
                color: "#eef3f8",
              }}
            />
            <Bar
              dataKey="weight"
              name="Sector weight (% of basket)"
              fill="#67e8d2"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
