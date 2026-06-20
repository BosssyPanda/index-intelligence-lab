import { cn } from "@/lib/utils";
import { MetricPanel } from "@/components/design/metric-panel";

type MetricCardProps = {
  label: string;
  value: string;
  description: string;
  note: string;
  compact?: boolean;
};

export function MetricCard({
  label,
  value,
  description,
  note,
  compact = false,
}: MetricCardProps) {
  return (
    <MetricPanel
      label={label}
      value={value}
      description={description}
      badge="Demo"
      badgeTone="warning"
      className={cn(compact ? "p-4" : "p-5")}
    >
      {note}
    </MetricPanel>
  );
}
