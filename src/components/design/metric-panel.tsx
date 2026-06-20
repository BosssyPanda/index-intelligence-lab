import { cn } from "@/lib/utils";
import { StatusBadge, type StatusTone } from "@/components/design/status-badge";

type MetricPanelProps = {
  label: string;
  value: string;
  description?: string;
  badge?: string;
  badgeTone?: StatusTone;
  className?: string;
  children?: React.ReactNode;
};

export function MetricPanel({
  label,
  value,
  description,
  badge,
  badgeTone = "neutral",
  className,
  children,
}: MetricPanelProps) {
  return (
    <article
      className={cn(
        "min-w-0 rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-[var(--shadow-subtle)] transition duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-[var(--shadow-lift)]",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted">{label}</p>
        {badge ? <StatusBadge tone={badgeTone}>{badge}</StatusBadge> : null}
      </div>
      <p className="mt-4 font-mono text-3xl font-semibold tracking-normal text-foreground tabular-nums">
        {value}
      </p>
      {description ? (
        <p className="mt-3 text-sm leading-6 text-muted">{description}</p>
      ) : null}
      {children ? (
        <div className="mt-4 border-t border-border pt-3 text-xs leading-5 text-muted">
          {children}
        </div>
      ) : null}
    </article>
  );
}
