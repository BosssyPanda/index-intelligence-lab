"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PassiveFlowCharts } from "@/components/flows/passive-flow-charts";
import {
  calculateDaysToTrade,
  calculateFloatAbsorption,
  calculatePrimaryScenario,
  calculateScenarioTable,
  classifyDaysToTradeSeverity,
  classifyFloatAbsorptionSeverity,
  formatPassiveFlowOutput,
  PASSIVE_FLOW_PRESET_WEIGHTS_PERCENT,
  validatePassiveFlowInputs,
  type PassiveFlowScenarioType,
} from "@/lib/passive-flow";
import {
  type PassiveFlowDataStatus,
  type PassiveFlowIndexOption,
  type PassiveFlowSnapshotContext,
} from "@/lib/passive-flow-data";

type PassiveFlowDashboardProps = {
  indexes: PassiveFlowIndexOption[];
  snapshotContexts: PassiveFlowSnapshotContext[];
  calculationTimestamp: string;
  warning: string | null;
};

type FormState = {
  scenarioType: PassiveFlowScenarioType;
  selectedSnapshotId: string;
  scenarioLabel: string;
  trackingAum: string;
  indexWeightPercent: string;
  oldIndexWeightPercent: string;
  newIndexWeightPercent: string;
  averageDailyDollarVolume: string;
  floatAdjustedMarketCap: string;
  notes: string;
};

const fieldClass =
  "mt-2 w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition focus:border-accent";
const labelClass = "text-sm font-medium text-foreground";
const modelUncertaintyDisclaimer =
  "Scenario analysis only. Not investment advice, not a price prediction, and not an estimate of exact market impact. Model outputs are estimates based on stated inputs and assumptions. They are not predictions of actual fund trading, market impact, index committee decisions, or future security prices.";

function scenarioTypeLabel(type: PassiveFlowScenarioType) {
  if (type === "reweighting") {
    return "Reweighting";
  }

  if (type === "exit_removal") {
    return "Exit/removal";
  }

  return "New inclusion";
}

function formatPercentFromDecimal(value: number) {
  return `${(value * 100).toFixed(2)}%`;
}

function formatOptionalPercent(value: number | null) {
  return value === null ? "not available" : `${(value * 100).toFixed(2)}%`;
}

function emptyOutput() {
  return {
    estimatedPassiveDemand: "Add assumptions",
    daysToTrade: "Add assumptions",
    floatAbsorption: "Add assumptions",
  };
}

function severityBadgeClass(severity: string) {
  if (severity === "Severe") {
    return "border-[#f08a8a]/60 bg-[#3a1414]/40 text-[#ffb3b3]";
  }

  if (severity === "Elevated") {
    return "border-warning/40 bg-warning/10 text-warning";
  }

  if (severity === "Moderate") {
    return "border-accent/30 bg-accent-soft text-accent";
  }

  return "border-border bg-surface-2 text-muted";
}

function deriveDashboardDataStatus(
  selectedSnapshotId: string | null,
  snapshots: PassiveFlowSnapshotContext[],
): PassiveFlowDataStatus {
  const selectedSnapshot = selectedSnapshotId
    ? snapshots.find((snapshot) => snapshot.id === selectedSnapshotId)
    : null;

  if (!selectedSnapshot) {
    return {
      statusLabel: "Manual scenario assumptions",
      selectedSnapshot: null,
    };
  }

  return {
    statusLabel: "Database proxy snapshot context",
    selectedSnapshot,
  };
}

export function PassiveFlowDashboard({
  indexes,
  snapshotContexts,
  calculationTimestamp,
  warning,
}: PassiveFlowDashboardProps) {
  const [form, setForm] = useState<FormState>({
    scenarioType: "new_inclusion",
    selectedSnapshotId: "",
    scenarioLabel: "",
    trackingAum: "",
    indexWeightPercent: "",
    oldIndexWeightPercent: "",
    newIndexWeightPercent: "",
    averageDailyDollarVolume: "",
    floatAdjustedMarketCap: "",
    notes: "",
  });
  const [copyStatus, setCopyStatus] = useState<string | null>(null);

  const dataStatus = useMemo(
    () =>
      deriveDashboardDataStatus(
        form.selectedSnapshotId || null,
        snapshotContexts,
      ),
    [form.selectedSnapshotId, snapshotContexts],
  );

  const validation = useMemo(
    () =>
      validatePassiveFlowInputs({
        scenarioType: form.scenarioType,
        scenarioLabel: form.scenarioLabel,
        trackingAum: form.trackingAum,
        indexWeightPercent: form.indexWeightPercent,
        oldIndexWeightPercent: form.oldIndexWeightPercent,
        newIndexWeightPercent: form.newIndexWeightPercent,
        averageDailyDollarVolume: form.averageDailyDollarVolume,
        floatAdjustedMarketCap: form.floatAdjustedMarketCap,
        notes: form.notes,
        selectedSnapshotId: form.selectedSnapshotId || null,
      }),
    [form],
  );

  const result = useMemo(() => {
    if (!validation.ok || !validation.normalizedInput) {
      return null;
    }

    const estimatedPassiveDemand = calculatePrimaryScenario(
      validation.normalizedInput,
    );
    const daysToTrade = calculateDaysToTrade(
      estimatedPassiveDemand,
      validation.normalizedInput.averageDailyDollarVolume,
    );
    const floatAbsorption = calculateFloatAbsorption(
      estimatedPassiveDemand,
      validation.normalizedInput.floatAdjustedMarketCap,
    );

    return {
      estimatedPassiveDemand,
      daysToTrade,
      floatAbsorption,
      daysToTradeSeverity: classifyDaysToTradeSeverity(daysToTrade),
      floatAbsorptionSeverity: classifyFloatAbsorptionSeverity(floatAbsorption),
      formatted: formatPassiveFlowOutput({
        estimatedPassiveDemand,
        daysToTrade,
        floatAbsorption,
      }),
    };
  }, [validation]);

  const scenarioRows = useMemo(() => {
    if (!validation.ok || !validation.normalizedInput) {
      return [];
    }

    return calculateScenarioTable({
      trackingAum: validation.normalizedInput.trackingAum,
      averageDailyDollarVolume:
        validation.normalizedInput.averageDailyDollarVolume,
      floatAdjustedMarketCap: validation.normalizedInput.floatAdjustedMarketCap,
    });
  }, [validation]);

  const output = result?.formatted ?? emptyOutput();
  const primaryScenarioLabel =
    form.scenarioType === "exit_removal"
      ? "exit-pressure magnitude"
      : form.scenarioType === "reweighting"
        ? "reweighting-demand magnitude"
        : "passive-demand estimate";

  function updateForm<K extends keyof FormState>(field: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [field]: value }));
    setCopyStatus(null);
  }

  async function copyScenarioSummary() {
    const summary = [
      "Passive Flow Shock Model scenario summary",
      `Status: ${dataStatus.statusLabel}`,
      `Scenario type: ${scenarioTypeLabel(form.scenarioType)}`,
      `Scenario label: ${form.scenarioLabel || "Not provided"}`,
      `Modeled ${primaryScenarioLabel}: ${output.estimatedPassiveDemand}`,
      `Days of average dollar volume: ${output.daysToTrade}`,
      `Float absorption: ${output.floatAbsorption}`,
      `Notes: ${form.notes || "Not provided"}`,
      modelUncertaintyDisclaimer,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(summary);
      setCopyStatus("Scenario summary copied.");
    } catch {
      setCopyStatus("Clipboard unavailable. Select the page text to copy.");
    }
  }

  return (
    <div className="grid min-w-0 gap-6">
      {warning ? (
        <section className="rounded-lg border border-warning/40 bg-warning/10 p-5 text-sm leading-6 text-muted">
          {warning}
        </section>
      ) : null}

      <section className="rounded-lg border border-warning/40 bg-warning/10 p-5">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-warning">
          Model disclaimer
        </p>
        <p className="mt-3 text-sm leading-6 text-muted">
          {modelUncertaintyDisclaimer}
        </p>
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <div className="min-w-0 rounded-lg border border-border bg-surface p-5">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
            Assumption input panel
          </p>
          <h2 className="mt-3 text-xl font-semibold">Scenario assumptions</h2>
          <p className="mt-3 text-sm leading-6 text-muted">
            Enter manual USD assumptions and percentage-point weights. The
            formulas convert weights to decimals internally; enter 1.25 for
            1.25%, not 0.0125.
          </p>

          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            <label className={labelClass}>
              Scenario type
              <select
                className={fieldClass}
                value={form.scenarioType}
                onChange={(event) =>
                  updateForm(
                    "scenarioType",
                    event.target.value as PassiveFlowScenarioType,
                  )
                }
              >
                <option value="new_inclusion">new inclusion</option>
                <option value="reweighting">reweighting</option>
                <option value="exit_removal">exit/removal</option>
              </select>
              <span className="mt-1 block text-xs leading-5 text-muted">
                Select whether the assumption is a new weight, changed weight,
                or removed weight.
              </span>
            </label>

            <label className={labelClass}>
              Index/proxy context
              <select
                className={fieldClass}
                value={form.selectedSnapshotId}
                onChange={(event) =>
                  updateForm("selectedSnapshotId", event.target.value)
                }
              >
                <option value="">Manual assumptions only</option>
                {snapshotContexts.map((snapshot) => (
                  <option key={snapshot.id} value={snapshot.id}>
                    {snapshot.label}
                  </option>
                ))}
              </select>
              <span className="mt-1 block text-xs leading-5 text-muted">
                Active proxy snapshots add context only; they do not supply AUM,
                liquidity, or float assumptions.
              </span>
            </label>

            <label className={labelClass}>
              Scenario label or ticker
              <input
                className={fieldClass}
                value={form.scenarioLabel}
                onChange={(event) =>
                  updateForm("scenarioLabel", event.target.value)
                }
                placeholder="Optional label, ticker, or research note reference"
              />
              <span className="mt-1 block text-xs leading-5 text-muted">
                Used only to label this educational scenario.
              </span>
            </label>

            <label className={labelClass}>
              Tracking AUM in USD
              <input
                className={fieldClass}
                inputMode="decimal"
                value={form.trackingAum}
                onChange={(event) => updateForm("trackingAum", event.target.value)}
                placeholder="Manual assumption, e.g. 100000000000"
              />
              <span className="mt-1 block text-xs leading-5 text-muted">
                Total tracking assets assumption in USD. Leave blank until a
                source-backed assumption is available.
              </span>
            </label>

            <label className={labelClass}>
              Hypothetical index weight %
              <input
                className={fieldClass}
                inputMode="decimal"
                value={form.indexWeightPercent}
                onChange={(event) =>
                  updateForm("indexWeightPercent", event.target.value)
                }
                placeholder="Percentage-point input, e.g. 1.25"
              />
              <span className="mt-1 block text-xs leading-5 text-muted">
                Used for new inclusion scenarios. A value of 1.25 means 1.25%.
              </span>
            </label>

            <label className={labelClass}>
              Old index weight %
              <input
                className={fieldClass}
                inputMode="decimal"
                value={form.oldIndexWeightPercent}
                onChange={(event) =>
                  updateForm("oldIndexWeightPercent", event.target.value)
                }
                placeholder="Percentage-point input"
              />
              <span className="mt-1 block text-xs leading-5 text-muted">
                Used for reweighting and exit/removal scenarios.
              </span>
            </label>

            <label className={labelClass}>
              New index weight %
              <input
                className={fieldClass}
                inputMode="decimal"
                value={form.newIndexWeightPercent}
                onChange={(event) =>
                  updateForm("newIndexWeightPercent", event.target.value)
                }
                placeholder="Percentage-point input"
              />
              <span className="mt-1 block text-xs leading-5 text-muted">
                Used for reweighting scenarios.
              </span>
            </label>

            <label className={labelClass}>
              Average daily dollar volume
              <input
                className={fieldClass}
                inputMode="decimal"
                value={form.averageDailyDollarVolume}
                onChange={(event) =>
                  updateForm("averageDailyDollarVolume", event.target.value)
                }
                placeholder="Manual USD assumption"
              />
              <span className="mt-1 block text-xs leading-5 text-muted">
                Denominator for days of average dollar volume.
              </span>
            </label>

            <label className={labelClass}>
              Float-adjusted market cap
              <input
                className={fieldClass}
                inputMode="decimal"
                value={form.floatAdjustedMarketCap}
                onChange={(event) =>
                  updateForm("floatAdjustedMarketCap", event.target.value)
                }
                placeholder="Manual USD assumption"
              />
              <span className="mt-1 block text-xs leading-5 text-muted">
                Denominator for float absorption.
              </span>
            </label>

            <label className={`${labelClass} lg:col-span-2`}>
              Optional notes
              <textarea
                className={`${fieldClass} min-h-24`}
                value={form.notes}
                onChange={(event) => updateForm("notes", event.target.value)}
                placeholder="Assumption source notes, caveats, or research context"
              />
            </label>
          </div>

          {!validation.ok ? (
            <div className="mt-5 rounded border border-[#f08a8a]/60 bg-[#3a1414]/40 p-4">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#ffb3b3]">
                Validation errors
              </p>
              <ul className="mt-2 list-inside list-disc text-sm leading-6 text-muted">
                {validation.errors.map((error) => (
                  <li key={error}>{error}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        <div className="grid min-w-0 gap-4">
          {[
            {
              label: "estimated passive demand",
              value: output.estimatedPassiveDemand,
              note: result
                ? `Shows the ${primaryScenarioLabel} under these assumptions.`
                : "Scenario estimate after valid inputs.",
            },
            {
              label: "days of average dollar volume",
              value: output.daysToTrade,
              note: result
                ? `${result.daysToTradeSeverity} heuristic liquidity-pressure label.`
                : "Liquidity-pressure indicator after valid inputs.",
            },
            {
              label: "float absorption",
              value: output.floatAbsorption,
              note: result
                ? `${result.floatAbsorptionSeverity} heuristic float-absorption label.`
                : "Share of float-adjusted market cap after valid inputs.",
            },
            {
              label: "selected scenario type",
              value: scenarioTypeLabel(form.scenarioType),
              note: "Controls which weight assumption drives the main output.",
            },
            {
              label: "data/assumption status",
              value: dataStatus.statusLabel,
              note: "Numeric assumptions are manual user input. Snapshot context is provenance only.",
            },
          ].map((metric) => (
            <article
              key={metric.label}
              className="rounded-lg border border-border bg-surface-2 p-5"
            >
              <p className="text-sm font-medium text-muted">{metric.label}</p>
              <p className="mt-3 break-words font-mono text-2xl font-semibold tracking-normal">
                {metric.value}
              </p>
              <p className="mt-3 text-sm leading-6 text-muted">{metric.note}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="min-w-0 rounded-lg border border-border bg-surface p-5">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
          Scenario preset table
        </p>
        <h2 className="mt-3 text-xl font-semibold">Preset weight scenarios</h2>
        <p className="mt-3 text-sm leading-6 text-muted">
          Presets are fixed educational weight scenarios. Severity labels are
          simplified, non-predictive liquidity-pressure heuristics, not trading
          advice.
        </p>
        <div className="mt-5 max-w-full overflow-x-auto">
          <table className="min-w-[920px] border-collapse text-left text-sm">
            <caption className="sr-only">
              Preset modeled flow magnitude scenarios using manual numeric
              assumptions and the current proxy context status.
            </caption>
            <thead className="border-b border-border text-xs uppercase tracking-[0.16em] text-muted">
              <tr>
                <th className="px-3 py-3 font-medium">Hypothetical index weight</th>
                <th className="px-3 py-3 text-right font-medium">
                  Modeled flow magnitude
                </th>
                <th className="px-3 py-3 text-right font-medium">
                  Days of average dollar volume
                </th>
                <th className="px-3 py-3 text-right font-medium">
                  Float absorption %
                </th>
                <th className="px-3 py-3 font-medium">Heuristic severity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {(scenarioRows.length > 0
                ? scenarioRows
                : PASSIVE_FLOW_PRESET_WEIGHTS_PERCENT.map((weightPercent) => ({
                    weightPercent,
                    weight: weightPercent / 100,
                    estimatedPassiveDemand: Number.NaN,
                    daysToTrade: Number.NaN,
                    floatAbsorption: Number.NaN,
                    daysToTradeSeverity: "Low" as const,
                    floatAbsorptionSeverity: "Low" as const,
                  }))
              ).map((row) => {
                const formatted = formatPassiveFlowOutput({
                  estimatedPassiveDemand: row.estimatedPassiveDemand,
                  daysToTrade: row.daysToTrade,
                  floatAbsorption: row.floatAbsorption,
                });
                const severity = scenarioRows.length
                  ? row.daysToTradeSeverity
                  : "Add assumptions";

                return (
                  <tr key={row.weightPercent}>
                    <td className="px-3 py-3 font-mono text-xs text-accent">
                      {row.weightPercent.toFixed(2)}%
                    </td>
                    <td className="px-3 py-3 text-right font-mono text-xs">
                      {formatted.estimatedPassiveDemand}
                    </td>
                    <td className="px-3 py-3 text-right font-mono text-xs">
                      {formatted.daysToTrade}
                    </td>
                    <td className="px-3 py-3 text-right font-mono text-xs">
                      {formatted.floatAbsorption}
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`rounded border px-2 py-1 font-mono text-[11px] uppercase tracking-[0.14em] ${severityBadgeClass(severity)}`}
                      >
                        {severity}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="mt-4 grid gap-2 rounded border border-border bg-surface-2 p-4 text-xs leading-5 text-muted sm:grid-cols-2 lg:grid-cols-4">
          <p>
            <span className="text-foreground">Numeric assumptions:</span> manual
            user input.
          </p>
          <p>
            <span className="text-foreground">Proxy context:</span>{" "}
            {dataStatus.statusLabel}.
          </p>
          <p>
            <span className="text-foreground">Calculated:</span>{" "}
            {calculationTimestamp}.
          </p>
          <p>
            <span className="text-foreground">Limitation:</span> scenario
            estimates under stated inputs; not exact market impact.
          </p>
        </div>
      </section>

      <PassiveFlowCharts rows={scenarioRows} canDisplay={scenarioRows.length > 0} />

      <section className="rounded-lg border border-border bg-surface p-5">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
          Interpretation
        </p>
        <h2 className="mt-3 text-xl font-semibold">
          Liquidity-pressure interpretation
        </h2>
        <div className="mt-3 grid gap-3 text-sm leading-6 text-muted">
          <p>
            Higher days-to-trade means the modeled demand is large relative to
            normal liquidity under the average daily dollar volume assumption.
          </p>
          <p>
            Higher float absorption means the modeled demand is large relative
            to available float under the float-adjusted market cap assumption.
          </p>
          <p>
            These metrics are pressure indicators, not price predictions.
            Actual market outcomes depend on liquidity, anticipation, hedging,
            arbitrage, index methodology, timing, and market conditions.
          </p>
        </div>
      </section>

      <section className="rounded-lg border border-border bg-surface p-5">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
          Assumptions and provenance
        </p>
        <h2 className="mt-3 text-xl font-semibold">
          Assumptions and provenance
        </h2>
        <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="text-muted">Numeric assumptions</dt>
            <dd className="mt-1 font-mono text-xs">Manual user input</dd>
          </div>
          <div>
            <dt className="text-muted">Proxy context status</dt>
            <dd className="mt-1 font-mono text-xs">{dataStatus.statusLabel}</dd>
          </div>
          <div>
            <dt className="text-muted">Calculation timestamp</dt>
            <dd className="mt-1 font-mono text-xs">{calculationTimestamp}</dd>
          </div>
          <div>
            <dt className="text-muted">Scenario label</dt>
            <dd className="mt-1">{form.scenarioLabel || "Not provided"}</dd>
          </div>
          <div>
            <dt className="text-muted">Scenario type</dt>
            <dd className="mt-1">{scenarioTypeLabel(form.scenarioType)}</dd>
          </div>
          <div>
            <dt className="text-muted">Tracking AUM</dt>
            <dd className="mt-1 font-mono text-xs">
              {form.trackingAum || "Not provided"}
            </dd>
          </div>
          <div>
            <dt className="text-muted">Hypothetical index weight</dt>
            <dd className="mt-1 font-mono text-xs">
              {form.indexWeightPercent
                ? `${form.indexWeightPercent}%`
                : "Not provided"}
            </dd>
          </div>
          <div>
            <dt className="text-muted">Old index weight</dt>
            <dd className="mt-1 font-mono text-xs">
              {form.oldIndexWeightPercent
                ? `${form.oldIndexWeightPercent}%`
                : "Not provided"}
            </dd>
          </div>
          <div>
            <dt className="text-muted">New index weight</dt>
            <dd className="mt-1 font-mono text-xs">
              {form.newIndexWeightPercent
                ? `${form.newIndexWeightPercent}%`
                : "Not provided"}
            </dd>
          </div>
          <div>
            <dt className="text-muted">Average daily dollar volume</dt>
            <dd className="mt-1 font-mono text-xs">
              {form.averageDailyDollarVolume || "Not provided"}
            </dd>
          </div>
          <div>
            <dt className="text-muted">Float-adjusted market cap</dt>
            <dd className="mt-1 font-mono text-xs">
              {form.floatAdjustedMarketCap || "Not provided"}
            </dd>
          </div>
          <div>
            <dt className="text-muted">Available index rows</dt>
            <dd className="mt-1 font-mono text-xs">{indexes.length}</dd>
          </div>
          <div>
            <dt className="text-muted">Available proxy contexts</dt>
            <dd className="mt-1 font-mono text-xs">{snapshotContexts.length}</dd>
          </div>
          <div className="sm:col-span-2 lg:col-span-4">
            <dt className="text-muted">Optional notes</dt>
            <dd className="mt-1">{form.notes || "Not provided"}</dd>
          </div>
        </dl>

        {dataStatus.selectedSnapshot ? (
          <div className="mt-5 rounded border border-warning/40 bg-warning/10 p-4 text-sm leading-6 text-muted">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-warning">
              Proxy snapshot context
            </p>
            <p className="mt-2">
              {dataStatus.selectedSnapshot.sourceName} -{" "}
              {dataStatus.selectedSnapshot.sourceType}
            </p>
            <p className="mt-2">
              Snapshot date: {dataStatus.selectedSnapshot.snapshotDate}. Import
              date: {dataStatus.selectedSnapshot.importDate}. Citation:{" "}
              {dataStatus.selectedSnapshot.sourceUrl ??
                dataStatus.selectedSnapshot.citationLabel}
              .
            </p>
            <dl className="mt-3 grid gap-3 sm:grid-cols-3">
              <div className="rounded border border-warning/30 bg-background/40 p-3">
                <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-warning">
                  Freshness
                </dt>
                <dd className="mt-1">
                  {dataStatus.selectedSnapshot.freshness.status} -{" "}
                  {dataStatus.selectedSnapshot.freshness.label}
                </dd>
              </div>
              <div className="rounded border border-warning/30 bg-background/40 p-3">
                <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-warning">
                  Stored total
                </dt>
                <dd className="mt-1">
                  {formatOptionalPercent(dataStatus.selectedSnapshot.totalWeight)}
                </dd>
              </div>
              <div className="rounded border border-warning/30 bg-background/40 p-3">
                <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-warning">
                  Computed total
                </dt>
                <dd className="mt-1">
                  {formatOptionalPercent(
                    dataStatus.selectedSnapshot.computedTotalWeight,
                  )}{" "}
                  ({dataStatus.selectedSnapshot.computedWeightQuality.status})
                </dd>
              </div>
            </dl>
            {dataStatus.selectedSnapshot.qualityWarnings.length > 0 ? (
              <ul className="mt-3 list-disc space-y-1 pl-5">
                {dataStatus.selectedSnapshot.qualityWarnings.map((qualityWarning) => (
                  <li key={qualityWarning}>{qualityWarning}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 rounded border border-accent/30 bg-accent-soft p-3">
                Proxy context passes the visible V1 freshness and metadata checks.
              </p>
            )}
            <p className="mt-2">{dataStatus.selectedSnapshot.limitationNote}</p>
            <p className="mt-2">
              {dataStatus.selectedSnapshot.sourceLimitationNote}
            </p>
            <p className="mt-2">
              This proxy context does not provide AUM, liquidity, float, or
              market-cap assumptions for the model.
            </p>
          </div>
        ) : (
          <p className="mt-5 rounded border border-border bg-surface-2 p-4 text-sm leading-6 text-muted">
            Manual assumption mode is active. No database proxy snapshot is used
            as calculation input.
          </p>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            className="rounded border border-accent/40 bg-accent-soft px-4 py-2 text-sm font-medium text-accent transition hover:border-accent"
            onClick={copyScenarioSummary}
          >
            Copy scenario summary
          </button>
          {copyStatus ? (
            <span className="text-sm text-muted">{copyStatus}</span>
          ) : null}
        </div>
      </section>

      <section className="rounded-lg border border-border bg-surface p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
              Formula notes
            </p>
            <h2 className="mt-3 text-xl font-semibold">Formula notes</h2>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-muted">
              These formulas use decimal weights internally. UI inputs are
              percentage points and are converted before calculation. For
              example, enter 1.25 for 1.25%, not 0.0125.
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
          {[
            "estimated_passive_demand = tracking_AUM * index_weight",
            "days_to_trade = estimated_passive_demand / average_daily_dollar_volume",
            "float_absorption = estimated_passive_demand / float_adjusted_market_cap",
            "reweighting_demand = tracking_AUM * abs(new_weight - old_weight)",
            "exit_pressure = tracking_AUM * old_weight",
          ].map((formula) => (
            <pre
              key={formula}
              className="overflow-x-auto rounded border border-border bg-background p-3 font-mono text-xs leading-5 text-accent"
            >
              {formula}
            </pre>
          ))}
        </div>
        <p className="mt-5 text-sm leading-6 text-muted">
          Heuristic severity thresholds are simplified liquidity-pressure
          labels. They are non-predictive and should not be treated as trading
          advice. Reweighting and exit/removal outputs use the magnitude of the
          modeled weight change or removed weight.
        </p>
      </section>
    </div>
  );
}
