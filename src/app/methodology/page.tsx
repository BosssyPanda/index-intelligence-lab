import { ComplianceLanguageTable } from "@/components/research/compliance-language-table";
import { DataSourceTable } from "@/components/research/data-source-table";
import { FormulaCard } from "@/components/research/formula-card";
import { LimitationBox } from "@/components/research/limitation-box";
import { MethodologyRuleMatrix } from "@/components/research/methodology-rule-matrix";
import { PageHeader } from "@/components/research/page-header";
import { SourceFreshnessTable } from "@/components/research/source-freshness-table";
import { SourceHierarchyCard } from "@/components/research/source-hierarchy-card";
import {
  complianceLanguageRows,
  formulaReferences,
  getMethodologyPageData,
  modelLimitations,
  sourceFreshnessRows,
  sourceHierarchyItems,
} from "@/lib/methodology";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Methodology",
};

type MethodologySectionProps = {
  title: string;
  description?: string;
  children: React.ReactNode;
};

function MethodologySection({
  title,
  description,
  children,
}: MethodologySectionProps) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-5 max-w-3xl">
        <h2 className="text-2xl font-semibold tracking-normal sm:text-3xl">
          {title}
        </h2>
        {description ? (
          <p className="mt-3 text-sm leading-6 text-muted sm:text-base">
            {description}
          </p>
        ) : null}
      </div>
      {children}
    </section>
  );
}

export default async function MethodologyPage() {
  const methodologyData = await getMethodologyPageData();

  return (
    <div>
      <PageHeader
        eyebrow="Methodology"
        title="Methodology and source transparency"
        description="A database-backed reference page for source hierarchy, index rules, data provenance, formula definitions, and model limitations."
      />

      <MethodologySection title="Methodology Overview">
        <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
          <section className="rounded-lg border border-border bg-surface p-6">
            <h3 className="text-xl font-semibold">
              Educational market-structure research
            </h3>
            <p className="mt-4 text-sm leading-7 text-muted">
              Index Intelligence Lab studies how index construction rules,
              passive-flow scenarios, concentration risk, and index-inclusion
              mechanics shape U.S. equity market structure. The platform is
              built around methodology, provenance, source limitations, and
              transparent scenario framing.
            </p>
            <p className="mt-4 text-sm leading-7 text-muted">
              This is not stock research, not investment advice, and not price
              prediction. The project does not recommend any action on any
              security and does not claim official licensed constituent or
              weight data unless that data is explicitly provided and licensed.
            </p>
          </section>
          <LimitationBox
            tone="warning"
            title="Phase boundary"
            body="This page explains methodology and source policy. It does not import holdings, fetch market data, run dashboard calculations, or model final simulator logic."
          />
        </div>
      </MethodologySection>

      {methodologyData.error ? (
        <MethodologySection title="Methodology data warning">
          <LimitationBox
            tone="warning"
            title="Database-backed sections are using fallback state"
            body={methodologyData.error}
          />
        </MethodologySection>
      ) : null}

      <MethodologySection
        title="Data Source Hierarchy"
        description="Source quality determines what claims the platform can make. Higher-ranked sources are stronger for rules, but no source category automatically proves current official index membership or weights."
      >
        <div className="grid gap-4 lg:grid-cols-2">
          {sourceHierarchyItems.map((item) => (
            <SourceHierarchyCard key={item.title} {...item} />
          ))}
        </div>
      </MethodologySection>

      <MethodologySection
        title="Official Methodology vs Proxy Holdings"
        description="The project separates rule documents from holdings snapshots so future research cannot blur methodology, proxy exposure, and official licensed data."
      >
        <div className="grid gap-5 lg:grid-cols-3">
          <section className="rounded-lg border border-border bg-surface p-5">
            <h3 className="text-lg font-semibold">Official methodology</h3>
            <p className="mt-3 text-sm leading-6 text-muted">
              Official methodology documents explain rules, weighting concepts,
              construction logic, review cadence, and discretion caveats. They
              do not provide a live constituent file inside this project.
            </p>
          </section>
          <section className="rounded-lg border border-border bg-surface p-5">
            <h3 className="text-lg font-semibold">Proxy snapshots</h3>
            <p className="mt-3 text-sm leading-6 text-muted">
              Public ETF holdings can approximate public index exposure for
              education, but they are proxy snapshots and are not official
              licensed index constituent or weight data.
            </p>
          </section>
          <section className="rounded-lg border border-border bg-surface p-5">
            <h3 className="text-lg font-semibold">Required provenance</h3>
            <p className="mt-3 text-sm leading-6 text-muted">
              Proxy snapshots must always show source, source URL or citation
              label, snapshot date, import date, and limitation note before
              being used in public-facing tables.
            </p>
          </section>
        </div>
      </MethodologySection>

      <MethodologySection
        title="Source Registry"
        description="These records come from the Phase 2 Prisma seed. They are methodology and provenance records, not live market data."
      >
        <div data-testid="source-registry">
          <DataSourceTable sources={methodologyData.dataSources} />
        </div>
      </MethodologySection>

      <MethodologySection
        title="Index Rule Source Map"
        description="Seeded methodology summaries are intentionally conservative. They identify source-backed rule categories without overclaiming exact eligibility, membership, or weights."
      >
        <MethodologyRuleMatrix ruleSourceMap={methodologyData.ruleSourceMap} />
      </MethodologySection>

      <MethodologySection
        title="Formula Reference"
        description="These cards document formulas, input units, output units, and limitations. They do not power dashboard calculations on this page."
      >
        <div className="grid gap-5 lg:grid-cols-2">
          {formulaReferences.map((formula) => (
            <FormulaCard key={formula.name} {...formula} />
          ))}
        </div>
      </MethodologySection>

      <MethodologySection
        title="Model Limitations"
        description="The limitations below must remain visible beside data tables, concentration formulas, passive-flow scenarios, and future model work."
      >
        <div className="grid gap-4 lg:grid-cols-2">
          {modelLimitations.map((limitation) => (
            <LimitationBox key={limitation.title} {...limitation} />
          ))}
        </div>
      </MethodologySection>

      <MethodologySection
        title="Banned vs Acceptable Language"
        description="This table is the only place on the page that intentionally lists prohibited phrasing. Product copy and model output must use the acceptable framing."
      >
        <ComplianceLanguageTable rows={complianceLanguageRows} />
      </MethodologySection>

      <MethodologySection
        title="Source Freshness Policy"
        description="Freshness rules tell future importers and reviewers when data should be treated as current, stale, historical, or incomplete."
      >
        <SourceFreshnessTable rows={sourceFreshnessRows} />
      </MethodologySection>
    </div>
  );
}
