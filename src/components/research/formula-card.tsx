import { ResearchPanel } from "@/components/design/research-panel";

type FormulaCardProps = {
  name: string;
  formula: string;
  inputUnits: string[];
  outputUnits: string;
  meaning: string;
  limitation: string;
  status: string;
};

export function FormulaCard({
  name,
  formula,
  inputUnits,
  outputUnits,
  meaning,
  limitation,
  status,
}: FormulaCardProps) {
  return (
    <ResearchPanel as="article" tone="elevated">
      <h3 className="text-xl font-semibold">{name}</h3>
      <pre className="mt-4 overflow-x-auto rounded border border-border bg-background p-3 font-mono text-xs leading-5 text-accent">
        {formula}
      </pre>
      <dl className="mt-4 grid gap-3 text-sm">
        <div>
          <dt className="text-muted">Input units</dt>
          <dd className="mt-1">
            <ul className="list-inside list-disc space-y-1">
              {inputUnits.map((unit) => (
                <li key={unit}>{unit}</li>
              ))}
            </ul>
          </dd>
        </div>
        <div>
          <dt className="text-muted">Output units</dt>
          <dd className="mt-1">{outputUnits}</dd>
        </div>
        <div>
          <dt className="text-muted">What it means</dt>
          <dd className="mt-1 leading-6">{meaning}</dd>
        </div>
        <div>
          <dt className="text-muted">Main limitation</dt>
          <dd className="mt-1 leading-6">{limitation}</dd>
        </div>
        <div>
          <dt className="text-muted">Implementation status</dt>
          <dd className="mt-1 leading-6">{status}</dd>
        </div>
      </dl>
    </ResearchPanel>
  );
}
