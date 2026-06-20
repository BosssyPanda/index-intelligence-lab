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
  return (
    <article className="flex flex-col gap-4 rounded-lg border border-border bg-surface-2 p-5">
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
              <CartesianGrid stroke="rgba(143,161,181,0.18)" vertical={false} />
              <XAxis dataKey="name" stroke="#8fa1b5" tickLine={false} />
              <YAxis stroke="#8fa1b5" tickLine={false} />
              <Tooltip
                contentStyle={{
                  background: "#0f141c",
                  border: "1px solid #263241",
                  borderRadius: 8,
                  color: "#eef3f8",
                }}
              />
              <Bar dataKey="topWeight" fill="#67e8d2" radius={[4, 4, 0, 0]} />
              <Bar dataKey="residual" fill="#263241" radius={[4, 4, 0, 0]} />
            </BarChart>
          ) : (
            <AreaChart data={data} margin={{ left: 0, right: 8 }}>
              <CartesianGrid stroke="rgba(143,161,181,0.18)" vertical={false} />
              <XAxis dataKey="name" stroke="#8fa1b5" tickLine={false} />
              <YAxis stroke="#8fa1b5" tickLine={false} />
              <Tooltip
                contentStyle={{
                  background: "#0f141c",
                  border: "1px solid #263241",
                  borderRadius: 8,
                  color: "#eef3f8",
                }}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#67e8d2"
                fill="rgba(103,232,210,0.18)"
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
    </article>
  );
}
