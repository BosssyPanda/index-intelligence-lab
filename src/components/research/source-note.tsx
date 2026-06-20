type SourceNoteProps = {
  title: string;
  source: string;
  citation: string;
  snapshotDate: string;
  importDate: string;
  limitation: string;
};

export function SourceNote({
  title,
  source,
  citation,
  snapshotDate,
  importDate,
  limitation,
}: SourceNoteProps) {
  return (
    <section className="rounded-lg border border-border bg-surface p-5">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
        Source note
      </p>
      <h2 className="mt-3 text-xl font-semibold">{title}</h2>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-muted">Source</dt>
          <dd className="mt-1 text-foreground">{source}</dd>
        </div>
        <div>
          <dt className="text-muted">Citation label</dt>
          <dd className="mt-1 text-foreground">{citation}</dd>
        </div>
        <div>
          <dt className="text-muted">Snapshot date</dt>
          <dd className="mt-1 text-foreground">{snapshotDate}</dd>
        </div>
        <div>
          <dt className="text-muted">Import date</dt>
          <dd className="mt-1 text-foreground">{importDate}</dd>
        </div>
      </dl>
      <p className="mt-4 border-t border-border pt-4 text-sm leading-6 text-muted">
        {limitation}
      </p>
    </section>
  );
}
