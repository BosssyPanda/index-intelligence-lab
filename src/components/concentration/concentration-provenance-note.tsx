import type { ConcentrationSourceMetadata } from "@/lib/concentration-data";

type ConcentrationProvenanceNoteProps = {
  source: ConcentrationSourceMetadata;
  statusLabel: string;
};

export function ConcentrationProvenanceNote({
  source,
  statusLabel,
}: ConcentrationProvenanceNoteProps) {
  const sourceReference = source.url || source.citationLabel || "Not provided";

  return (
    <div className="rounded border border-border bg-background/50 p-3 text-xs leading-5 text-muted">
      <p className="font-mono uppercase tracking-[0.16em] text-accent">
        Dataset provenance
      </p>
      <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
        <span>
          <span className="text-foreground">Status:</span> {statusLabel}
        </span>
        <span>
          <span className="text-foreground">Source:</span> {source.name}
        </span>
        <span>
          <span className="text-foreground">Type:</span> {source.sourceType}
        </span>
        <span>
          <span className="text-foreground">Snapshot:</span>{" "}
          {source.snapshotDate || "Not provided"}
        </span>
        <span>
          <span className="text-foreground">Imported:</span>{" "}
          {source.importDate || "Not provided"}
        </span>
      </div>
      <p className="mt-2">
        <span className="text-foreground">Citation/URL:</span>{" "}
        {source.url ? (
          <a className="text-accent underline" href={source.url}>
            {sourceReference}
          </a>
        ) : (
          sourceReference
        )}
      </p>
      <p className="mt-1">
        <span className="text-foreground">Limitation:</span>{" "}
        {source.limitationNote || "No limitation note provided."}
      </p>
    </div>
  );
}
