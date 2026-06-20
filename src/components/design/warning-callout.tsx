import { ResearchPanel } from "@/components/design/research-panel";
import { cn } from "@/lib/utils";

type WarningCalloutProps = {
  title: string;
  body: string | React.ReactNode;
  tone?: "warning" | "danger" | "success";
  eyebrow?: string;
};

export function WarningCallout({
  title,
  body,
  tone = "warning",
  eyebrow = "Limitation note",
}: WarningCalloutProps) {
  const eyebrowClass =
    tone === "danger"
      ? "text-[var(--danger)]"
      : tone === "success"
        ? "text-[var(--success)]"
        : "text-warning";

  return (
    <ResearchPanel tone={tone}>
      <p className={cn("iil-eyebrow", eyebrowClass)}>
        {eyebrow}
      </p>
      <h2 className="mt-3 text-xl font-semibold text-foreground">{title}</h2>
      <div className="mt-3 text-sm leading-6 text-muted">
        {typeof body === "string" ? <p>{body}</p> : body}
      </div>
    </ResearchPanel>
  );
}
