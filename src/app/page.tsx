import Link from "next/link";
import { PageShell } from "@/components/design/page-shell";
import { ResearchPanel } from "@/components/design/research-panel";
import { SectionHeader } from "@/components/design/section-header";
import { StatusBadge } from "@/components/design/status-badge";
import { MotionReveal } from "@/components/motion/motion-reveal";
import { LimitationWarning } from "@/components/research/limitation-warning";
import { MethodologyNote } from "@/components/research/methodology-note";
import { SourceNote } from "@/components/research/source-note";
import { FeatureCard } from "@/components/ui/feature-card";
import { featureCards } from "@/lib/demo-data";

const researchSystemSteps = [
  {
    label: "01",
    title: "Methodology",
    body: "Official rule documents define what can be studied and what cannot be inferred.",
  },
  {
    label: "02",
    title: "Proxy snapshot",
    body: "Manual holdings files remain dated, labeled, and limited before they enter dashboards.",
  },
  {
    label: "03",
    title: "Model layer",
    body: "Concentration and flow formulas run on stated inputs with visible assumptions.",
  },
  {
    label: "04",
    title: "Research note",
    body: "Archive posts connect the model output to source discipline and limitations.",
  },
];

const capabilityRows = [
  ["Concentration", "Top-weight concentration, HHI, effective count"],
  ["Passive flows", "Scenario demand, liquidity scale, float absorption"],
  ["Data policy", "Source, date, import, limitation, proxy status"],
  ["Admin V1", "Local snapshot importer and freshness dashboard"],
] as const;

export default function Home() {
  return (
    <div>
      <section className="border-b border-border bg-surface/60 px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto grid w-full max-w-7xl gap-10 lg:grid-cols-[1.04fr_0.96fr] lg:items-center">
          <MotionReveal className="flex flex-col gap-8">
            <div className="flex flex-col gap-5">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
                V1 local research platform
              </p>
              <h1 className="max-w-4xl text-5xl font-semibold tracking-normal text-foreground sm:text-6xl lg:text-7xl">
                Index Intelligence Lab
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-muted sm:text-xl">
                A serious market-structure lab for index rules, passive flows,
                concentration risk, and source-aware scenario analysis.
              </p>
            </div>
            <div className="flex flex-col gap-3 text-sm leading-6 text-muted">
              <p>
                This project studies index construction, not stock picking. V1
                connects methodology pages, tested concentration and
                passive-flow formulas, a local research archive, and a protected
                manual proxy-snapshot importer.
              </p>
              <p>
                The intellectual goal is to make passive-index mechanics
                inspectable: methodology rules, concentration, flow pressure,
                data provenance, and model limitations all stay visible.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/concentration"
                className="bg-accent px-4 py-2 text-sm font-medium text-white shadow-[var(--shadow-subtle)] transition hover:bg-[var(--accent-strong)]"
              >
                View concentration dashboard
              </Link>
              <Link
                href="/methodology"
                className="border border-border bg-surface px-4 py-2 text-sm font-medium text-foreground transition hover:border-border-strong hover:bg-surface-2"
              >
                Read methodology notes
              </Link>
            </div>
          </MotionReveal>

          <MotionReveal delay={0.08}>
            <ResearchPanel tone="elevated" className="p-0">
              <div className="border-b border-border p-5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted">
                      Research system
                    </p>
                    <h2 className="mt-2 text-xl font-semibold">
                      From source to published note
                    </h2>
                  </div>
                  <StatusBadge tone="accent">V1</StatusBadge>
                </div>
              </div>
              <div className="grid gap-0 divide-y divide-border">
                {researchSystemSteps.map((step) => (
                  <div key={step.label} className="grid gap-4 p-5 sm:grid-cols-[3.5rem_1fr]">
                    <span className="font-mono text-xs uppercase tracking-[0.16em] text-accent">
                      {step.label}
                    </span>
                    <div>
                      <h3 className="font-semibold text-foreground">{step.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-muted">{step.body}</p>
                    </div>
                  </div>
                ))}
              </div>
            </ResearchPanel>
          </MotionReveal>
        </div>
      </section>

      <PageShell className="grid gap-14">
        <section className="grid gap-5 lg:grid-cols-[0.8fr_1.2fr]">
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

      <section className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <SectionHeader
          eyebrow="V1 capabilities"
          title="Built around evidence boundaries"
          description="The interface separates methodology, proxy data, assumptions, and model output so readers can see what each page proves and what it does not prove."
        />
        <ResearchPanel tone="elevated" className="p-0">
          <dl className="divide-y divide-border">
            {capabilityRows.map(([label, body]) => (
              <div key={label} className="grid gap-2 p-4 sm:grid-cols-[10rem_1fr]">
                <dt className="font-mono text-xs uppercase tracking-[0.14em] text-accent">
                  {label}
                </dt>
                <dd className="text-sm leading-6 text-muted">{body}</dd>
              </div>
            ))}
          </dl>
        </ResearchPanel>
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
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

      <ResearchPanel tone="elevated">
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
      </ResearchPanel>
      </PageShell>
    </div>
  );
}
