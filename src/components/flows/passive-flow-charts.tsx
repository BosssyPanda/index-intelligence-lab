"use client";

import type { PassiveFlowScenarioRow } from "@/lib/passive-flow";
import { formatPassiveFlowOutput } from "@/lib/passive-flow";

type PassiveFlowChartsProps = {
  rows: PassiveFlowScenarioRow[];
  canDisplay: boolean;
};

type ChartMetric = "demand" | "days" | "absorption";

function metricValue(row: PassiveFlowScenarioRow, metric: ChartMetric) {
  if (metric === "days") {
    return row.daysToTrade;
  }

  if (metric === "absorption") {
    return row.floatAbsorption;
  }

  return row.estimatedPassiveDemand;
}

function metricLabel(row: PassiveFlowScenarioRow, metric: ChartMetric) {
  const formatted = formatPassiveFlowOutput({
    estimatedPassiveDemand: row.estimatedPassiveDemand,
    passiveFlowShares: row.passiveFlowShares,
    daysToTrade: row.daysToTrade,
    dollarVolumeDaysToTrade: row.dollarVolumeDaysToTrade,
    floatAbsorption: row.floatAbsorption,
  });

  if (metric === "days") {
    return formatted.daysToTrade;
  }

  if (metric === "absorption") {
    return formatted.floatAbsorption;
  }

  return formatted.estimatedPassiveDemand;
}

function BarChartPanel({
  title,
  description,
  rows,
  metric,
  colorClass,
}: {
  title: string;
  description: string;
  rows: PassiveFlowScenarioRow[];
  metric: ChartMetric;
  colorClass: string;
}) {
  const maxValue = Math.max(...rows.map((row) => metricValue(row, metric)), 0);
  const maxRow = rows.reduce<PassiveFlowScenarioRow | null>((current, row) => {
    if (!current || metricValue(row, metric) > metricValue(current, metric)) {
      return row;
    }

    return current;
  }, null);

  return (
    <section
      className="iil-panel p-5"
      aria-label={title}
    >
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
        <span>Scale starts at 0</span>
        <span>
          Max {maxRow ? metricLabel(maxRow, metric) : "not available"}
        </span>
      </div>
      <div className="mt-5 grid gap-3">
        {rows.map((row) => {
          const value = metricValue(row, metric);
          const width = maxValue > 0 ? Math.max((value / maxValue) * 100, 2) : 0;

          return (
            <div key={`${metric}-${row.weightPercent}`} className="grid gap-2">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="font-mono text-xs text-accent">
                  {row.weightPercent.toFixed(2)}%
                </span>
                <span className="font-mono text-xs text-muted">
                  {metricLabel(row, metric)}
                </span>
              </div>
              <div className="h-3 overflow-hidden rounded bg-background">
                <div
                  className={`h-full rounded ${colorClass}`}
                  aria-label={`${row.weightPercent.toFixed(2)}% scenario: ${metricLabel(row, metric)}`}
                  style={{ width: `${width}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function PassiveFlowCharts({ rows, canDisplay }: PassiveFlowChartsProps) {
  if (!canDisplay) {
    return (
      <section className="iil-warning p-5">
        <h2 className="text-xl font-semibold">Charts need assumptions</h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          Add valid manual assumptions to render modeled demand, liquidity
          scale, and float absorption charts.
        </p>
      </section>
    );
  }

  return (
    <div className="grid min-w-0 gap-6 xl:grid-cols-3">
      <BarChartPanel
        title="Modeled flow magnitude by weight scenario"
        description="Dollar magnitude from the preset hypothetical index weights under the current tracking AUM assumption."
        rows={rows}
        metric="demand"
        colorClass="bg-accent"
      />
      <BarChartPanel
        title="Days of average share volume"
        description="Liquidity scale measure comparing modeled shares with average daily share volume."
        rows={rows}
        metric="days"
        colorClass="bg-warning"
      />
      <BarChartPanel
        title="Float absorption by weight scenario"
        description="Modeled shares as a share of the float-shares assumption."
        rows={rows}
        metric="absorption"
        colorClass="bg-muted"
      />
    </div>
  );
}
