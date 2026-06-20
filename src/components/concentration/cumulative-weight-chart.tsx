"use client";

import {
  Area,
  AreaChart,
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

type CumulativeWeightChartProps = {
  data: ConcentrationDashboardData;
};

export function CumulativeWeightChart({ data }: CumulativeWeightChartProps) {
  const tooltipStyle = {
    background: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius-md)",
    color: "var(--foreground)",
    boxShadow: "var(--shadow-subtle)",
  };

  if (!data.canDisplayMetrics) {
    return (
      <section className="iil-warning p-5">
        <h2 className="text-xl font-semibold">
          Cumulative concentration needs review
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          The chart is blocked until the snapshot has valid decimal weights.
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

  const chartData = data.holdings.slice(0, 20).map((holding) => ({
    name: String(holding.rank),
    cumulativeWeight: holding.cumulativeWeight,
  }));

  return (
    <section className="iil-panel p-5">
      <h2 className="text-xl font-semibold">Cumulative concentration chart</h2>
      <p className="mt-2 text-sm leading-6 text-muted">
        Cumulative share captured by the largest rows, shown through the top
        20 when available.
      </p>
      <div className="mt-4">
        <ConcentrationProvenanceNote
          source={data.source}
          statusLabel={data.statusLabel}
        />
      </div>
      <div className="mt-5 h-72 min-h-72 w-full min-w-0 overflow-hidden">
        <ResponsiveContainer width="100%" height={288} minWidth={0}>
          <AreaChart data={chartData} margin={{ left: 0, right: 8 }}>
            <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
            <XAxis
              dataKey="name"
              stroke="var(--chart-axis)"
              tickLine={false}
              label={{
                value: "Rank",
                position: "insideBottom",
                offset: -4,
                fill: "var(--chart-axis)",
              }}
            />
            <YAxis
              stroke="var(--chart-axis)"
              tickLine={false}
              tickFormatter={(value) => formatPercent(Number(value), 0)}
              label={{
                value: "% of basket",
                angle: -90,
                position: "insideLeft",
                fill: "var(--chart-axis)",
              }}
            />
            <Legend
              verticalAlign="top"
              align="right"
              formatter={() => "Cumulative weight (% of basket)"}
            />
            <Tooltip
              formatter={(value) => [
                formatPercent(Number(value), 2),
                "Cumulative weight (% of basket)",
              ]}
              labelFormatter={(label) => `Through rank ${label}`}
              contentStyle={tooltipStyle}
            />
            <Area
              type="monotone"
              dataKey="cumulativeWeight"
              name="Cumulative weight (% of basket)"
              stroke="var(--chart-primary)"
              fill="rgba(33,77,111,0.14)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
