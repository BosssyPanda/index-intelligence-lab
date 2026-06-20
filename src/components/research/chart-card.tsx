"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type ChartDatum = {
  name: string;
  value?: number;
  topWeight?: number;
  residual?: number;
};

type ChartCardProps = {
  title: string;
  description: string;
  data: ChartDatum[];
  variant?: "area" | "bar";
};

export function ChartCard({
  title,
  description,
  data,
  variant = "area",
}: ChartCardProps) {
  const tooltipStyle = {
    background: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius-md)",
    color: "var(--foreground)",
    boxShadow: "var(--shadow-subtle)",
  };

  return (
    <article className="flex flex-col gap-4 rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-[var(--shadow-subtle)]">
      <div className="flex flex-col gap-2">
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-lg font-semibold">{title}</h2>
          <span className="rounded-md border border-accent/30 bg-accent-soft px-2 py-1 font-mono text-[0.68rem] uppercase tracking-[0.16em] text-accent">
            Mock chart
          </span>
        </div>
        <p className="text-sm leading-6 text-muted">{description}</p>
      </div>
      <div className="h-64 min-h-64 w-full">
        <ResponsiveContainer width="100%" height={256} minWidth={0}>
          {variant === "bar" ? (
            <BarChart data={data} margin={{ left: 0, right: 8 }}>
              <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
              <XAxis dataKey="name" stroke="var(--chart-axis)" tickLine={false} />
              <YAxis stroke="var(--chart-axis)" tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar
                dataKey="topWeight"
                fill="var(--chart-primary)"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="residual"
                fill="var(--chart-muted)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          ) : (
            <AreaChart data={data} margin={{ left: 0, right: 8 }}>
              <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
              <XAxis dataKey="name" stroke="var(--chart-axis)" tickLine={false} />
              <YAxis stroke="var(--chart-axis)" tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area
                type="monotone"
                dataKey="value"
                stroke="var(--chart-primary)"
                fill="rgba(33,77,111,0.14)"
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
    </article>
  );
}
