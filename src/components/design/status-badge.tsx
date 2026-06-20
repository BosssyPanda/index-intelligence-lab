import { cn } from "@/lib/utils";

export type StatusTone =
  | "neutral"
  | "accent"
  | "success"
  | "warning"
  | "danger";

type StatusBadgeProps = {
  children: React.ReactNode;
  tone?: StatusTone;
  className?: string;
};

export function StatusBadge({
  children,
  tone = "neutral",
  className,
}: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center rounded-[var(--radius-sm)] border px-2 py-1 font-mono text-[11px] uppercase tracking-[0.13em]",
        tone === "neutral" && "border-border bg-surface-2 text-muted",
        tone === "accent" && "border-accent/30 bg-accent-soft text-accent",
        tone === "success" &&
          "border-[var(--success)] bg-[var(--success-soft)] text-[var(--success)]",
        tone === "warning" && "border-warning/35 bg-[var(--warning-soft)] text-warning",
        tone === "danger" &&
          "border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]",
        className,
      )}
    >
      {children}
    </span>
  );
}
