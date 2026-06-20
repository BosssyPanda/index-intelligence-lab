import Link from "next/link";
import { ConcentrationInterpretationBox } from "@/components/concentration/concentration-interpretation-box";
import { ConcentrationMetricCards } from "@/components/concentration/concentration-metric-cards";
import { ConcentrationSourceBanner } from "@/components/concentration/concentration-source-banner";
import { CumulativeWeightChart } from "@/components/concentration/cumulative-weight-chart";
import { DrawdownStressTable } from "@/components/concentration/drawdown-stress-table";
import { SectorConcentrationChart } from "@/components/concentration/sector-concentration-chart";
import { TopHoldingsTable } from "@/components/concentration/top-holdings-table";
import { WeightDistributionChart } from "@/components/concentration/weight-distribution-chart";
import { getConcentrationDashboardData } from "@/lib/concentration-data";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Concentration Risk Dashboard",
};

function FormulaReferenceSection() {
  const formulas = [
    {
      name: "Top N weight",
      formula: "top_n_weight = sum(largest n weight_i values)",
      note: "Shows how much of the basket is represented by the largest rows.",
    },
    {
      name: "HHI",
      formula: "HHI = sum(weight_i ^ 2)",
      note: "A concentration measure using decimal weights.",
    },
    {
      name: "Effective number of stocks",
      formula: "effective_number_of_stocks = 1 / HHI",
      note: "Equal-weight count implied by the observed concentration score.",
    },
    {
      name: "Drawdown impact",
      formula: "estimated_index_impact = group_weight * negative_shock",
      note: "A simplified scenario calculation, not a prediction.",
    },
  ];

  return (
    <section className="rounded-lg border border-border bg-surface p-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
            Formulas
          </p>
          <h2 className="mt-3 text-xl font-semibold">Formula reference</h2>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-muted">
            These formulas use decimal weights internally. See the full
            methodology page for units, limitations, and future model coverage.
          </p>
        </div>
        <Link
          href="/methodology"
          className="w-fit rounded border border-border px-3 py-2 text-sm text-muted transition hover:bg-surface-2 hover:text-foreground"
        >
          View methodology
        </Link>
      </div>
      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        {formulas.map((formula) => (
          <article
            key={formula.name}
            className="rounded border border-border bg-surface-2 p-4"
          >
            <h3 className="font-semibold">{formula.name}</h3>
            <pre className="mt-3 overflow-x-auto rounded border border-border bg-background p-3 font-mono text-xs leading-5 text-accent">
              {formula.formula}
            </pre>
            <p className="mt-3 text-sm leading-6 text-muted">{formula.note}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export default async function ConcentrationPage() {
  const data = await getConcentrationDashboardData();

  return (
    <div>
      <section className="border-b border-border bg-surface/40 px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.24em] text-accent">
                Flagship model
              </p>
              <h1 className="mt-4 max-w-4xl text-4xl font-semibold tracking-normal sm:text-5xl">
                Concentration Risk Dashboard
              </h1>
            </div>
            <span className="w-fit rounded border border-accent/30 bg-accent-soft px-3 py-2 font-mono text-xs uppercase tracking-[0.16em] text-accent">
              {data.statusLabel}
            </span>
          </div>
          <p className="max-w-3xl text-base leading-7 text-muted sm:text-lg">
            Measures whether a broad index behaves like a diversified portfolio
            or like a smaller set of dominant holdings under the stated source,
            snapshot date, and limitation note.
          </p>
          {data.warning ? (
            <div className="rounded border border-warning/40 bg-warning/10 p-4 text-sm leading-6 text-muted">
              {data.warning}
            </div>
          ) : null}
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:px-6 lg:px-8">
        <ConcentrationSourceBanner data={data} />
        <ConcentrationMetricCards data={data} />
        <ConcentrationInterpretationBox data={data} />
        <div className="grid gap-6 xl:grid-cols-2">
          <WeightDistributionChart data={data} />
          <CumulativeWeightChart data={data} />
        </div>
        <SectorConcentrationChart data={data} />
        <TopHoldingsTable holdings={data.holdings} data={data} />
        <DrawdownStressTable data={data} />
        <FormulaReferenceSection />
      </div>
    </div>
  );
}
