import type { MethodologyRuleSourceMapItem } from "@/lib/methodology";
import { ResearchPanel } from "@/components/design/research-panel";
import { StatusBadge } from "@/components/design/status-badge";
import { LimitationBox } from "@/components/research/limitation-box";

type MethodologyRuleMatrixProps = {
  ruleSourceMap: MethodologyRuleSourceMapItem[];
};

export function MethodologyRuleMatrix({
  ruleSourceMap,
}: MethodologyRuleMatrixProps) {
  const expectedIndexCount = 4;
  const hasIncompleteRuleData =
    ruleSourceMap.length > 0 &&
    (ruleSourceMap.length < expectedIndexCount ||
      ruleSourceMap.some((index) => index.rules.length === 0));

  if (ruleSourceMap.length === 0) {
    return (
      <LimitationBox
        tone="warning"
        title="Index rule source map unavailable"
        body="No methodology rules were returned. The source-map data is incomplete, so Phase 2 seed data or local database access should be checked."
      />
    );
  }

  return (
    <div className="space-y-5" data-testid="methodology-rule-source-map">
      {hasIncompleteRuleData ? (
        <LimitationBox
          tone="warning"
          title="Index rule source map incomplete"
          body="One or more expected index methodology groups or rule links are missing. Check Phase 2 seed data before relying on the database-backed source map."
        />
      ) : null}
      <div className="grid gap-5 lg:grid-cols-2">
        {ruleSourceMap.map((index) => {
          const categories = [
            ...new Set(index.rules.map((rule) => rule.category)),
          ];
          const sourceLabels = [
            ...new Set(index.rules.map((rule) => rule.source.citationLabel)),
          ];

          return (
            <ResearchPanel
              as="article"
              key={index.id}
              tone="elevated"
            >
              <div className="flex flex-col gap-2 border-b border-border pb-4">
                <p className="iil-eyebrow text-accent">
                  {index.code}
                </p>
                <h3 className="text-xl font-semibold">{index.name}</h3>
                <p className="text-sm text-muted">{index.family}</p>
              </div>
              <dl className="mt-4 grid gap-3 text-sm">
                <div>
                  <dt className="text-muted">Weighting method</dt>
                  <dd className="mt-1">{index.weightingMethod}</dd>
                </div>
                <div>
                  <dt className="text-muted">Selection mechanism</dt>
                  <dd className="mt-1">{index.selectionMechanism}</dd>
                </div>
                <div>
                  <dt className="text-muted">Main market-structure risk</dt>
                  <dd className="mt-1">{index.mainRisk}</dd>
                </div>
                <div>
                  <dt className="text-muted">Methodology rule categories</dt>
                  <dd className="mt-2 flex flex-wrap gap-2">
                    {categories.length > 0 ? (
                      categories.map((category) => (
                        <StatusBadge key={category}>
                          {category}
                        </StatusBadge>
                      ))
                    ) : (
                      <span className="text-warning">
                        Missing seeded rule category
                      </span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted">Source/citation label</dt>
                  <dd className="mt-1 font-mono text-xs text-accent">
                    {sourceLabels.length > 0
                      ? sourceLabels.join(", ")
                      : "Missing source label"}
                  </dd>
                </div>
              </dl>
              <div className="mt-5 space-y-3 border-t border-border pt-4">
                {index.rules.length > 0 ? (
                  index.rules.map((rule) => (
                    <section key={rule.id}>
                      <h4 className="text-sm font-semibold">{rule.ruleName}</h4>
                      <p className="mt-1 text-sm leading-6 text-muted">
                        {rule.ruleSummary}
                      </p>
                      <p className="mt-1 iil-eyebrow text-muted">
                        High-level public methodology - {rule.confidenceLevel}
                      </p>
                      <p className="mt-2 text-xs leading-5 text-muted">
                        {rule.limitationNote}
                      </p>
                    </section>
                  ))
                ) : (
                  <p className="text-sm leading-6 text-warning">
                    Methodology rules are missing for this index. Treat this
                    source-map row as incomplete until the seed data is fixed.
                  </p>
                )}
              </div>
            </ResearchPanel>
          );
        })}
      </div>
    </div>
  );
}
