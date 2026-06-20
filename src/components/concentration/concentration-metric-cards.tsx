import { MetricPanel } from "@/components/design/metric-panel";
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
  const badgeTone =
    data.status === "invalid_snapshot"
      ? "danger"
      : data.isSynthetic
        ? "warning"
        : "accent";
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
    <section className="grid w-full max-w-full min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {metrics.map((metric) => (
        <MetricPanel
          key={metric.label}
          label={metric.label}
          value={metric.value}
          description={metric.description}
          badge={badge}
          badgeTone={badgeTone}
        />
      ))}
    </section>
  );
}
