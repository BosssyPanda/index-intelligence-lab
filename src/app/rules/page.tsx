import { ResearchPanel } from "@/components/design/research-panel";
import { LimitationWarning } from "@/components/research/limitation-warning";
import { PageHeader } from "@/components/research/page-header";
import { SourceNote } from "@/components/research/source-note";
import { ruleCards } from "@/lib/demo-data";

export const metadata = {
  title: "Index Rule Comparator",
};

export default function RulesPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Index Rule Comparator"
        title="High-level methodology comparison shell"
        description="A conservative placeholder for comparing index construction categories without claiming exact current constituents or weights."
      />
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-5 md:grid-cols-2">
          {ruleCards.map((index) => (
            <ResearchPanel
              as="article"
              key={index.name}
              tone="elevated"
              className="flex flex-col gap-5"
            >
              <div>
                <p className="iil-eyebrow text-muted">
                  {index.family}
                </p>
                <h2 className="mt-3 text-2xl font-semibold">{index.name}</h2>
              </div>
              <ul className="grid gap-2">
                {index.categories.map((category) => (
                  <li
                    key={category}
                    className="rounded-md border border-border bg-surface-2 px-3 py-2 text-sm text-muted"
                  >
                    {category}
                  </li>
                ))}
              </ul>
              <p className="border-t border-border pt-4 text-sm leading-6 text-muted">
                {index.limitation}
              </p>
            </ResearchPanel>
          ))}
        </div>
        <LimitationWarning
          title="Comparator limitation"
          body="This comparator remains a high-level methodology view. Any future rule table must attach each rule to a source, source URL or citation label, snapshot date, import date, and limitation note."
        />
        <SourceNote
          title="Methodology source status"
          source="Phase 0 governance documentation"
          citation="DATA_POLICY.md"
          snapshotDate="Not a data snapshot"
          importDate="Local V1 implementation"
          limitation="No official current index membership or official current weight data is included."
        />
      </div>
    </div>
  );
}
