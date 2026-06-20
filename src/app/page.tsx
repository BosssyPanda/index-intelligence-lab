import Link from "next/link";
import { ChartCard } from "@/components/research/chart-card";
import { LimitationWarning } from "@/components/research/limitation-warning";
import { MethodologyNote } from "@/components/research/methodology-note";
import { MetricCard } from "@/components/research/metric-card";
import { SourceNote } from "@/components/research/source-note";
import { FeatureCard } from "@/components/ui/feature-card";
import {
  concentrationMetrics,
  featureCards,
  homepageChartData,
} from "@/lib/demo-data";

export default function Home() {
  return (
    <div className="flex flex-col gap-20 px-4 py-12 sm:px-6 lg:px-8">
      <section className="mx-auto grid w-full max-w-7xl gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-5">
            <p className="font-mono text-xs uppercase tracking-[0.24em] text-accent">
              V1 local research platform
            </p>
            <h1 className="max-w-4xl text-5xl font-semibold tracking-normal text-foreground sm:text-6xl lg:text-7xl">
              Index Intelligence Lab
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-muted sm:text-xl">
              Market-structure research on index rules, passive flows,
              concentration risk, and inclusion shocks.
            </p>
          </div>
          <div className="flex flex-col gap-3 text-sm leading-6 text-muted">
            <p>
              This project studies index construction, not stock picking. V1
              includes public methodology pages, tested concentration and
              passive-flow formulas, a local research archive, and a protected
              manual proxy-snapshot importer.
            </p>
            <p>
              The intellectual goal is to make passive-index mechanics visible:
              methodology rules, concentration, flow pressure, data provenance,
              and model limitations.
            </p>
            <p>
              Public dashboards use imported proxy snapshots when reviewed data
              exists and clearly labeled synthetic fallback data otherwise.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/concentration"
              className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-background transition hover:bg-accent/90"
            >
              View concentration dashboard
            </Link>
            <Link
              href="/methodology"
              className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition hover:border-accent/60"
            >
              Read methodology notes
            </Link>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-surface p-5 shadow-2xl shadow-black/20">
          <div className="mb-5 flex items-center justify-between gap-4 border-b border-border pb-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">
                Research dashboard preview
              </p>
              <h2 className="mt-2 text-xl font-semibold">
                Concentration snapshot context
              </h2>
            </div>
            <span className="rounded-md border border-accent/40 bg-accent-soft px-3 py-1 font-mono text-xs text-accent">
              DEMO
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {concentrationMetrics.slice(0, 4).map((metric) => (
              <MetricCard key={metric.label} {...metric} compact />
            ))}
          </div>
          <div className="mt-4">
            <ChartCard
              title="Demo concentration path"
              description="Placeholder chart using mock values only."
              data={homepageChartData}
            />
          </div>
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-7xl gap-5 lg:grid-cols-[0.8fr_1.2fr]">
        <MethodologyNote
          title="Thesis"
          body="Index Intelligence Lab studies how methodology rules and passive ownership mechanics can shape market structure. It focuses on rules, concentration, flow pressure, and limitations instead of security recommendations."
        />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {featureCards.map((feature) => (
            <FeatureCard key={feature.title} {...feature} />
          ))}
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-7xl gap-5 md:grid-cols-3">
        <MethodologyNote
          title="Research question"
          body="How do index rules and passive tracking mechanics change what gets owned, traded, and concentrated in U.S. equity markets?"
        />
        <MethodologyNote
          title="Model discipline"
          body="The strongest V1 work is constrained to concentration analysis and passive-flow scenarios before fragile inclusion scenarios are expanded."
        />
        <MethodologyNote
          title="Data discipline"
          body="Data tables must expose source, source URL or citation label, snapshot date, import date, and limitation note."
        />
      </section>

      <section className="mx-auto grid w-full max-w-7xl gap-5 lg:grid-cols-2">
        <LimitationWarning
          title="V1 status"
          body="V1 runs locally with Prisma-backed source metadata, manual CSV proxy snapshot imports, tested formulas, local research notes, and basic local admin protection. No live data feed or official licensed index holdings are claimed."
        />
        <SourceNote
          title="Research boundary"
          source="Phase 0 governance docs"
          citation="PROJECT_SPEC.md, DATA_POLICY.md, COMPLIANCE_DISCLAIMER.md"
          snapshotDate="V1 local review"
          importDate="Local implementation"
          limitation="No live data, no public deployment status, and no official licensed index holdings are claimed. Imported ETF holdings remain proxy snapshots."
        />
      </section>

      <section className="mx-auto w-full max-w-7xl rounded-lg border border-border bg-surface p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="max-w-3xl">
            <h2 className="text-2xl font-semibold">Disclaimer</h2>
            <p className="mt-3 text-sm leading-6 text-muted">
              Index Intelligence Lab is educational market-structure research.
              It does not recommend any action on securities, does not provide
              investment advice, and does not provide price predictions.
            </p>
          </div>
          <Link
            href="/methodology"
            className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition hover:border-accent/60"
          >
            View methodology
          </Link>
        </div>
      </section>
    </div>
  );
}
