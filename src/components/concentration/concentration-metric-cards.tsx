import type { ConcentrationDashboardData } from "@/lib/concentration-data";
import {
  formatCount,
  formatDecimal,
  formatPercent,
} from "@/components/concentration/format";

type ConcentrationMetricCardsProps = {
  data: ConcentrationDashboardData;
};

export function ConcentrationMetricCards({ data }: ConcentrationMetricCardsProps) {
  const badge =
    data.status === "invalid_snapshot"
      ? "Needs review"
      : data.isSynthetic
        ? "Synthetic"
        : "Snapshot";
  const blockedValue = "Needs review";
  const metrics = [
    {
      label: "Number of holdings",
      value: String(data.metrics.holdingCount),
      description: "Rows included in the current concentration calculation.",
    },
    {
      label: "Total weight",
      value: formatPercent(data.metrics.totalWeight, 1),
      description: "Sum of decimal weights before any future import review.",
    },
    {
      label: "Top 5 weight",
      value: data.canDisplayMetrics
        ? formatPercent(data.metrics.top5Weight, 1)
        : blockedValue,
      description: "Share of the basket represented by the five largest rows.",
    },
    {
      label: "Top 10 weight",
      value: data.canDisplayMetrics
        ? formatPercent(data.metrics.top10Weight, 1)
        : blockedValue,
      description: "Share of the basket represented by the ten largest rows.",
    },
    {
      label: "HHI",
      value: data.canDisplayMetrics
        ? formatDecimal(data.metrics.hhi, 5)
        : blockedValue,
      description:
        "Sum of squared decimal weights across included rows, shown with extra precision for broad baskets.",
    },
    {
      label: "Effective number of stocks",
      value: data.canDisplayMetrics
        ? formatCount(data.metrics.effectiveNumberOfStocks, 1)
        : blockedValue,
      description: "Equal-weight count implied by the HHI concentration score.",
    },
  ];

  return (
    <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {metrics.map((metric) => (
        <article
          key={metric.label}
          className="rounded-lg border border-border bg-surface-2 p-5"
        >
          <div className="flex items-start justify-between gap-3">
            <p className="text-sm font-medium text-muted">{metric.label}</p>
            <span className="rounded border border-accent/30 bg-accent-soft px-2 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-accent">
              {badge}
            </span>
          </div>
          <p className="mt-3 font-mono text-3xl font-semibold tracking-normal">
            {metric.value}
          </p>
          <p className="mt-3 text-sm leading-6 text-muted">
            {metric.description}
          </p>
        </article>
      ))}
    </section>
  );
}
