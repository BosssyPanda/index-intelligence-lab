import { cn } from "@/lib/utils";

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
    <article
      className={cn(
        "flex flex-col gap-3 rounded-lg border border-border bg-surface-2",
        compact ? "p-4" : "p-5",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted">{label}</p>
        <span className="rounded-md border border-accent/30 bg-accent-soft px-2 py-1 font-mono text-[0.68rem] uppercase tracking-[0.16em] text-accent">
          Demo
        </span>
      </div>
      <p className="font-mono text-2xl font-semibold tracking-normal text-foreground">
        {value}
      </p>
      <p className="text-sm leading-6 text-muted">{description}</p>
      <p className="border-t border-border pt-3 text-xs leading-5 text-muted">
        {note}
      </p>
    </article>
  );
}
