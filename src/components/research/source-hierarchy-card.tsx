import { ResearchPanel } from "@/components/design/research-panel";

type SourceHierarchyCardProps = {
  rank: number;
  title: string;
  usedFor: string;
  notUsedFor: string;
  reliabilityLevel: string;
  limitation: string;
};

export function SourceHierarchyCard({
  rank,
  title,
  usedFor,
  notUsedFor,
  reliabilityLevel,
  limitation,
}: SourceHierarchyCardProps) {
  return (
    <ResearchPanel as="article" tone="elevated">
      <div className="flex items-start gap-4">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-accent/40 bg-accent-soft font-mono text-sm text-accent">
          {rank}
        </span>
        <div>
          <h3 className="text-lg font-semibold">{title}</h3>
          <p className="mt-1 font-mono text-xs uppercase tracking-[0.16em] text-muted">
            {reliabilityLevel}
          </p>
        </div>
      </div>
      <dl className="mt-5 grid gap-4 text-sm">
        <div>
          <dt className="text-muted">Used for</dt>
          <dd className="mt-1 leading-6">{usedFor}</dd>
        </div>
        <div>
          <dt className="text-muted">Not used for</dt>
          <dd className="mt-1 leading-6">{notUsedFor}</dd>
        </div>
        <div>
          <dt className="text-muted">Limitation</dt>
          <dd className="mt-1 leading-6">{limitation}</dd>
        </div>
      </dl>
    </ResearchPanel>
  );
}
