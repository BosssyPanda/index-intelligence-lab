import { cn } from "@/lib/utils";

type ResearchPanelProps = React.HTMLAttributes<HTMLElement> & {
  children: React.ReactNode;
  as?: "section" | "article" | "div" | "aside";
  tone?: "default" | "subtle" | "elevated" | "warning" | "danger" | "success";
};

export function ResearchPanel({
  children,
  className,
  as: Component = "section",
  tone = "default",
  ...props
}: ResearchPanelProps) {
  return (
    <Component
      {...props}
      className={cn(
        "min-w-0 rounded-[var(--radius-lg)] border p-5 sm:p-6",
        tone === "default" && "border-border bg-surface",
        tone === "subtle" && "border-transparent bg-surface-2",
        tone === "elevated" && "border-border bg-surface shadow-[var(--shadow-subtle)]",
        tone === "warning" && "border-warning/35 bg-[var(--warning-soft)]",
        tone === "danger" && "border-[var(--danger)] bg-[var(--danger-soft)]",
        tone === "success" && "border-[var(--success)] bg-[var(--success-soft)]",
        className,
      )}
    >
      {children}
    </Component>
  );
}
