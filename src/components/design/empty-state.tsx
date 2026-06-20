import { ResearchPanel } from "@/components/design/research-panel";

type EmptyStateProps = {
  title: string;
  body: string;
};

export function EmptyState({ title, body }: EmptyStateProps) {
  return (
    <ResearchPanel tone="warning">
      <p className="font-mono text-xs uppercase tracking-[0.18em] text-warning">
        Empty state
      </p>
      <h2 className="mt-3 text-xl font-semibold text-foreground">{title}</h2>
      <p className="mt-3 text-sm leading-6 text-muted">{body}</p>
    </ResearchPanel>
  );
}
