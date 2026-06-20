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
    <div className="iil-panel-muted p-3 text-xs leading-5 text-muted">
      <p className="iil-eyebrow text-accent">
        Dataset provenance
      </p>
      <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
        <span className="min-w-0 break-words">
          <span className="text-foreground">Status:</span> {statusLabel}
        </span>
        <span className="min-w-0 break-words">
          <span className="text-foreground">Source:</span> {source.name}
        </span>
        <span className="min-w-0 break-words">
          <span className="text-foreground">Type:</span> {source.sourceType}
        </span>
        <span className="min-w-0 break-words">
          <span className="text-foreground">Snapshot:</span>{" "}
          {source.snapshotDate || "Not provided"}
        </span>
        <span className="min-w-0 break-words">
          <span className="text-foreground">Imported:</span>{" "}
          {source.importDate || "Not provided"}
        </span>
      </div>
      <p className="mt-2 break-all">
        <span className="text-foreground">Citation/URL:</span>{" "}
        {source.url ? (
          <a className="text-accent underline" href={source.url}>
            {sourceReference}
          </a>
        ) : (
          sourceReference
        )}
      </p>
      <p className="mt-1 break-words">
        <span className="text-foreground">Limitation:</span>{" "}
        {source.limitationNote || "No limitation note provided."}
      </p>
    </div>
  );
}
