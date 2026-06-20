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

type WeightDistributionChartProps = {
  data: ConcentrationDashboardData;
};

export function WeightDistributionChart({
  data,
}: WeightDistributionChartProps) {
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
        <h2 className="text-xl font-semibold">Weight distribution needs review</h2>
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
    ticker: holding.ticker,
    weight: holding.weight,
  }));

  return (
    <section className="iil-panel p-5">
      <h2 className="text-xl font-semibold">Weight distribution by rank</h2>
      <p className="mt-2 text-sm leading-6 text-muted">
        Top rows ranked by basket weight. Values use decimal weights displayed
        as percentages.
      </p>
      <div className="mt-4">
        <ConcentrationProvenanceNote
          source={data.source}
          statusLabel={data.statusLabel}
        />
      </div>
      <div className="mt-5 h-72 min-h-72 w-full min-w-0 overflow-hidden">
        <ResponsiveContainer width="100%" height={288} minWidth={0}>
          <BarChart data={chartData} margin={{ left: 0, right: 8 }}>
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
              formatter={() => "Weight (% of basket)"}
            />
            <Tooltip
              formatter={(value) => [
                formatPercent(Number(value), 2),
                "Weight (% of basket)",
              ]}
              labelFormatter={(label, payload) => {
                const ticker = payload?.[0]?.payload?.ticker;

                return ticker ? `Rank ${label}: ${ticker}` : `Rank ${label}`;
              }}
              contentStyle={tooltipStyle}
            />
            <Bar
              dataKey="weight"
              name="Weight (% of basket)"
              fill="var(--chart-primary)"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
