import type { ResearchPostStatus } from "@/lib/research";

type ResearchStatusBadgeProps = {
  status: ResearchPostStatus;
};

export function ResearchStatusBadge({ status }: ResearchStatusBadgeProps) {
  const label = status === "published" ? "Published" : "Draft";
  const className =
    status === "published"
      ? "border-accent/40 bg-accent-soft text-accent"
      : "border-warning/40 bg-warning/10 text-warning";

  return (
    <span
      className={`w-fit rounded border px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.16em] ${className}`}
    >
      {label}
    </span>
  );
}
