import type { ConcentrationDashboardData } from "@/lib/concentration-data";
import { formatCount } from "@/components/concentration/format";

type ConcentrationInterpretationBoxProps = {
  data: ConcentrationDashboardData;
};

export function ConcentrationInterpretationBox({
  data,
}: ConcentrationInterpretationBoxProps) {
  return (
    <section className="rounded-lg border border-border bg-surface p-5">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
        Interpretation
      </p>
      <h2 className="mt-3 text-xl font-semibold">
        Headline count versus effective concentration
      </h2>
      <div className="mt-4 grid gap-4 text-sm leading-6 text-muted lg:grid-cols-2">
        {data.canDisplayMetrics ? (
          <p>
            This dataset has {data.metrics.holdingCount} holdings, but its
            effective number of stocks is{" "}
            {formatCount(data.metrics.effectiveNumberOfStocks, 1)}. When the
            effective count sits far below the row count, the basket behaves
            less diversified than the headline count suggests.
          </p>
        ) : (
          <p>
            This snapshot needs data review before concentration metrics can be
            interpreted. The dashboard still shows source and row-level context
            so the data-quality issue is visible.
          </p>
        )}
        <p>
          HHI is a concentration measure, not a prediction. This dashboard does
          not say whether an index is good or bad, and it is not investment
          advice. It only describes concentration under the stated source and
          limitation notes.
        </p>
      </div>
      {data.validation.warnings.length > 0 ? (
        <div className="mt-5 rounded border border-warning/40 bg-warning/10 p-4">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-warning">
            Weight review warning
          </p>
          <ul className="mt-2 list-inside list-disc text-sm leading-6 text-muted">
            {data.validation.warnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {data.validation.errors.length > 0 ? (
        <div className="mt-5 rounded border border-warning/40 bg-warning/10 p-4">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-warning">
            Weight validation issue
          </p>
          <ul className="mt-2 list-inside list-disc text-sm leading-6 text-muted">
            {data.validation.errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {data.calculationErrors.length > 0 ? (
        <div className="mt-5 rounded border border-warning/40 bg-warning/10 p-4">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-warning">
            Calculation blocked
          </p>
          <ul className="mt-2 list-inside list-disc text-sm leading-6 text-muted">
            {data.calculationErrors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
