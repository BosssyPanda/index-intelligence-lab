import { cn } from "@/lib/utils";

type DataTableFrameProps = {
  children: React.ReactNode;
  className?: string;
  minWidth?: string;
};

export function DataTableFrame({
  children,
  className,
  minWidth = "760px",
}: DataTableFrameProps) {
  return (
    <div
      className={cn(
        "max-w-full overflow-x-auto rounded-[var(--radius-lg)] border border-border bg-surface shadow-[var(--shadow-subtle)]",
        className,
      )}
    >
      <div style={{ minWidth }}>{children}</div>
    </div>
  );
}
