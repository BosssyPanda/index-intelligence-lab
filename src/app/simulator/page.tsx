import { LimitationWarning } from "@/components/research/limitation-warning";
import { MethodologyNote } from "@/components/research/methodology-note";
import { PageHeader } from "@/components/research/page-header";

export const metadata = {
  title: "Index Inclusion Simulator",
};

export default function SimulatorPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Index Inclusion Simulator"
        title="Conservative placeholder for a later scenario model"
        description="This future module will explore methodology-based scenarios. It will not predict actual provider decisions or index additions."
      />
      <div className="mx-auto grid max-w-7xl gap-5 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:px-8">
        <MethodologyNote
          title="Why this comes later"
          body="Index-inclusion analysis is fragile because methodology interpretation, timing, provider discretion, and licensed data can matter. The project will build concentration and passive-flow foundations first."
        />
        <LimitationWarning
          title="No decision forecasts"
          body="This shell does not screen securities, rank candidates, or claim that an index provider will make a specific decision."
        />
      </div>
    </div>
  );
}
