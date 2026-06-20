import { PassiveFlowDashboard } from "@/components/flows/passive-flow-dashboard";
import { StatusBadge } from "@/components/design/status-badge";
import { WarningCallout } from "@/components/design/warning-callout";
import { MotionReveal } from "@/components/motion/motion-reveal";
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
      <section className="border-b border-border bg-surface/65 px-4 py-12 sm:px-6 lg:px-8">
        <MotionReveal className="mx-auto flex max-w-7xl flex-col gap-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <p className="iil-eyebrow text-accent">
                Flagship model
              </p>
              <h1 className="mt-4 max-w-4xl text-4xl font-semibold tracking-normal sm:text-5xl">
                Passive Flow Shock Model
              </h1>
            </div>
            <StatusBadge tone="accent">
              {data.defaultStatusLabel}
            </StatusBadge>
          </div>
          <p className="max-w-3xl text-base leading-7 text-muted sm:text-lg">
            Scenario analysis of potential passive demand and trading-pressure
            scale from hypothetical index weight assumptions.
          </p>
          <WarningCallout
            eyebrow="Model boundary"
            title="Scenario analysis only"
            body="Not investment advice, not a price prediction, and not an estimate of exact market impact. Model outputs are estimates based on stated inputs and assumptions. They are not predictions of actual fund trading, market impact, index committee decisions, or future security prices."
          />
        </MotionReveal>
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
