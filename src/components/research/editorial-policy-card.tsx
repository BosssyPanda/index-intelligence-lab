import { ResearchPanel } from "@/components/design/research-panel";

export function EditorialPolicyCard() {
  return (
    <ResearchPanel tone="elevated">
      <p className="font-mono text-xs uppercase tracking-[0.16em] text-accent">
        Editorial policy
      </p>
      <h2 className="mt-3 text-xl font-semibold">
        Owner-approved research, not automated stock commentary
      </h2>
      <p className="mt-4 text-sm leading-7 text-muted">
        AI may draft structure and implementation, but the project owner
        approves research direction, assumptions, source selection, and final
        publication. Posts are educational research notes, not investment
        recommendations, not price predictions, and not material for trading,
        portfolio, or investment decisions.
      </p>
    </ResearchPanel>
  );
}
