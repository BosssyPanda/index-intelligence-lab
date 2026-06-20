import { PassiveFlowDashboard } from "@/components/flows/passive-flow-dashboard";
import { getPassiveFlowPageData } from "@/lib/passive-flow-data";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Passive Flow Shock Model",
};

export default async function FlowsPage() {
  const data = await getPassiveFlowPageData();
  const calculationTimestamp = new Date().toISOString();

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
                Passive Flow Shock Model
              </h1>
            </div>
            <span className="w-fit rounded border border-accent/30 bg-accent-soft px-3 py-2 font-mono text-xs uppercase tracking-[0.16em] text-accent">
              {data.defaultStatusLabel}
            </span>
          </div>
          <p className="max-w-3xl text-base leading-7 text-muted sm:text-lg">
            Scenario analysis of potential passive demand and trading-pressure
            scale from hypothetical index weight assumptions.
          </p>
          <div className="rounded border border-warning/40 bg-warning/10 p-4 text-sm leading-6 text-muted">
            Scenario analysis only. Not investment advice, not a price
            prediction, and not an estimate of exact market impact. Model
            outputs are estimates based on stated inputs and assumptions. They
            are not predictions of actual fund trading, market impact, index
            committee decisions, or future security prices.
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl min-w-0 gap-6 px-4 py-10 sm:px-6 lg:px-8">
        <PassiveFlowDashboard
          indexes={data.indexes}
          snapshotContexts={data.snapshotContexts}
          calculationTimestamp={calculationTimestamp}
          warning={data.warning}
        />
      </div>
    </div>
  );
}
