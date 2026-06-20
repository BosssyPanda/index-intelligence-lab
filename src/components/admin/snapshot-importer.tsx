"use client";

import Link from "next/link";
import { useMemo, useState, type ChangeEvent } from "react";
import type {
  HoldingsImportPreview,
  SnapshotHistoryItem,
} from "@/lib/holdings-import";

type ImportableIndexOption = {
  code: string;
  name: string;
  family: string;
};

type SnapshotImporterProps = {
  indexes: ImportableIndexOption[];
  initialHistory: SnapshotHistoryItem[];
  defaultLimitationNote: string;
};

type ApiResponse = {
  ok: boolean;
  errors: string[];
  warnings: string[];
  preview?: HoldingsImportPreview;
  snapshotId?: string;
  snapshots?: SnapshotHistoryItem[];
};

type MetadataState = {
  indexCode: string;
  proxyInstrumentTicker: string;
  proxyInstrumentName: string;
  sourceName: string;
  sourceType: string;
  sourceUrl: string;
  citationLabel: string;
  snapshotDate: string;
  limitationNote: string;
  makeActive: boolean;
};

const fieldClass =
  "mt-2 w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition focus:border-accent";
const labelClass = "text-sm font-medium text-foreground";
const errorPanelClass =
  "mt-4 rounded border border-[#f08a8a]/60 bg-[#3a1414]/40 p-4";
const errorHeadingClass =
  "font-mono text-xs uppercase tracking-[0.18em] text-[#ffb3b3]";
const warningPanelClass = "mt-4 rounded border border-warning/40 bg-warning/10 p-4";
const warningHeadingClass =
  "font-mono text-xs uppercase tracking-[0.18em] text-warning";

function todayIsoDate() {
  return new Date().toISOString().slice(0, 10);
}

function formatPercent(value: number) {
  return `${value.toFixed(2)}%`;
}

function formatDecimalWeightAsPercent(value: number | null) {
  return value === null ? "Not available" : formatPercent(value * 100);
}

function statusBadgeClass(status: string) {
  if (status === "active") {
    return "border-accent/40 bg-accent-soft text-accent";
  }

  if (status === "archived") {
    return "border-border bg-surface-2 text-muted";
  }

  return "border-warning/40 bg-warning/10 text-warning";
}

export function SnapshotImporter({
  indexes,
  initialHistory,
  defaultLimitationNote,
}: SnapshotImporterProps) {
  const defaultIndexCode = indexes[0]?.code ?? "SP500";
  const [metadata, setMetadata] = useState<MetadataState>({
    indexCode: defaultIndexCode,
    proxyInstrumentTicker: "",
    proxyInstrumentName: "",
    sourceName: "",
    sourceType: "etf_holdings_proxy",
    sourceUrl: "",
    citationLabel: "",
    snapshotDate: todayIsoDate(),
    limitationNote: defaultLimitationNote,
    makeActive: true,
  });
  const [csvText, setCsvText] = useState("");
  const [preview, setPreview] = useState<HoldingsImportPreview | null>(null);
  const [history, setHistory] = useState(initialHistory);
  const [errors, setErrors] = useState<string[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [isValidating, setIsValidating] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [resultMessage, setResultMessage] = useState<string | null>(null);

  const importDisabledReason = useMemo(() => {
    if (isImporting) {
      return "Import is running.";
    }

    if (!preview) {
      return "Validate the CSV before import.";
    }

    if (!preview.ok) {
      return "Resolve validation errors before import.";
    }

    return null;
  }, [isImporting, preview]);

  function updateMetadata<K extends keyof MetadataState>(
    field: K,
    value: MetadataState[K],
  ) {
    setMetadata((current) => ({ ...current, [field]: value }));
    setPreview(null);
    setResultMessage(null);
  }

  async function refreshHistory() {
    const response = await fetch("/api/admin/snapshots", {
      method: "GET",
    });
    const body = (await response.json()) as ApiResponse;

    if (body.ok && body.snapshots) {
      setHistory(body.snapshots);
    }
  }

  async function validateCsv() {
    setIsValidating(true);
    setResultMessage(null);

    try {
      const response = await fetch("/api/admin/snapshots/validate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ csvText, metadata }),
      });
      const body = (await response.json()) as ApiResponse;

      setPreview(body.preview ?? null);
      setErrors(body.errors ?? []);
      setWarnings(body.warnings ?? []);
    } finally {
      setIsValidating(false);
    }
  }

  async function importSnapshot() {
    if (importDisabledReason) {
      return;
    }

    setIsImporting(true);
    setResultMessage(null);

    try {
      const response = await fetch("/api/admin/snapshots/import", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ csvText, metadata }),
      });
      const body = (await response.json()) as ApiResponse;

      setPreview(body.preview ?? preview);
      setErrors(body.errors ?? []);
      setWarnings(body.warnings ?? []);

      if (body.ok && body.snapshotId) {
        setResultMessage(`Imported snapshot ${body.snapshotId}.`);
        await refreshHistory();
      }
    } finally {
      setIsImporting(false);
    }
  }

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrors(["CSV file is over the 5MB import limit."]);
      setPreview(null);
      return;
    }

    setCsvText(await file.text());
    setPreview(null);
    setResultMessage(null);
  }

  return (
    <div className="grid min-w-0 gap-6">
      <section className="min-w-0 rounded-lg border border-warning/40 bg-warning/10 p-5">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-warning">
          Proxy-data warning
        </p>
        <h2 className="mt-3 text-xl font-semibold">
          ETF holdings are proxy snapshots only
        </h2>
        <p className="mt-3 text-sm leading-6 text-muted">
          This importer stores manually imported holdings for educational
          market-structure analysis. The data is not official licensed index
          constituent data, source/date/limitation fields are mandatory, and
          old snapshots are preserved.
        </p>
        <p className="mt-2 text-sm leading-6 text-muted">
          This admin route is protected by basic local V1 admin auth. Keep it
          local-first and add stronger production auth before public multi-user
          deployment.
        </p>
      </section>

      <section
        aria-labelledby="required-metadata-heading"
        role="region"
        className="min-w-0 rounded-lg border border-border bg-surface p-5"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
              Required metadata
            </p>
            <h2 id="required-metadata-heading" className="mt-3 text-xl font-semibold">
              Required metadata
            </h2>
          </div>
          <Link
            href="/concentration"
            className="w-fit rounded border border-border px-3 py-2 text-sm text-muted transition hover:bg-surface-2 hover:text-foreground"
          >
            Open concentration dashboard
          </Link>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <label className={labelClass}>
            Index code
            <select
              className={fieldClass}
              value={metadata.indexCode}
              onChange={(event) => updateMetadata("indexCode", event.target.value)}
            >
              {indexes.map((index) => (
                <option key={index.code} value={index.code}>
                  {index.code} - {index.name}
                </option>
              ))}
            </select>
          </label>
          <label className={labelClass}>
            Proxy instrument ticker
            <input
              className={fieldClass}
              value={metadata.proxyInstrumentTicker}
              onChange={(event) =>
                updateMetadata("proxyInstrumentTicker", event.target.value)
              }
              placeholder="VOO, QQQ, DIA, IWM, or another proxy label"
            />
          </label>
          <label className={labelClass}>
            Proxy instrument name
            <input
              className={fieldClass}
              value={metadata.proxyInstrumentName}
              onChange={(event) =>
                updateMetadata("proxyInstrumentName", event.target.value)
              }
              placeholder="ETF or manually prepared proxy name"
            />
          </label>
          <label className={labelClass}>
            Source name
            <input
              className={fieldClass}
              value={metadata.sourceName}
              onChange={(event) => updateMetadata("sourceName", event.target.value)}
              placeholder="Sponsor, publisher, or manual source label"
            />
          </label>
          <label className={labelClass}>
            Source type
            <select
              className={fieldClass}
              value={metadata.sourceType}
              onChange={(event) => updateMetadata("sourceType", event.target.value)}
            >
              <option value="etf_holdings_proxy">etf_holdings_proxy</option>
              <option value="manual_csv_import">manual_csv_import</option>
            </select>
          </label>
          <label className={labelClass}>
            Source URL
            <input
              className={fieldClass}
              value={metadata.sourceUrl}
              onChange={(event) => updateMetadata("sourceUrl", event.target.value)}
              placeholder="https://example.test/source"
            />
          </label>
          <label className={labelClass}>
            Citation label
            <input
              className={fieldClass}
              value={metadata.citationLabel}
              onChange={(event) =>
                updateMetadata("citationLabel", event.target.value)
              }
              placeholder="Stable citation label if no source URL is available"
            />
          </label>
          <label className={labelClass}>
            Snapshot date
            <input
              className={fieldClass}
              type="date"
              value={metadata.snapshotDate}
              onChange={(event) => updateMetadata("snapshotDate", event.target.value)}
            />
          </label>
        </div>
        <label className={`${labelClass} mt-4 block`}>
          Limitation note
          <textarea
            className={`${fieldClass} min-h-24`}
            value={metadata.limitationNote}
            onChange={(event) =>
              updateMetadata("limitationNote", event.target.value)
            }
          />
        </label>
        <label className="mt-4 flex items-center gap-3 text-sm text-muted">
          <input
            type="checkbox"
            checked={metadata.makeActive}
            onChange={(event) => updateMetadata("makeActive", event.target.checked)}
          />
          Make this the active proxy snapshot for the selected index and proxy.
        </label>
      </section>

      <section className="min-w-0 rounded-lg border border-border bg-surface p-5">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
          CSV input
        </p>
        <h2 className="mt-3 text-xl font-semibold">Manual CSV snapshot</h2>
        <p className="mt-3 text-sm leading-6 text-muted">
          Required columns: ticker, companyName, weightPercent. Optional
          columns: sector, industry, rank, exchange, cik, isFinancial.
        </p>
        <label className={`${labelClass} mt-5 block`}>
          CSV holdings text
          <textarea
            className={`${fieldClass} min-h-56 font-mono text-xs`}
            value={csvText}
            onChange={(event) => {
              setCsvText(event.target.value);
              setPreview(null);
              setResultMessage(null);
            }}
            placeholder="ticker,companyName,weightPercent,sector"
          />
        </label>
        <label className={`${labelClass} mt-4 block`}>
          Upload CSV file
          <input
            className={fieldClass}
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileChange}
          />
        </label>
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            className="rounded border border-accent/40 bg-accent-soft px-4 py-2 text-sm font-medium text-accent transition hover:border-accent"
            onClick={validateCsv}
            disabled={isValidating}
          >
            {isValidating ? "Validating..." : "Validate CSV"}
          </button>
          <button
            type="button"
            className="rounded border border-border px-4 py-2 text-sm font-medium text-foreground transition enabled:hover:bg-surface-2 disabled:cursor-not-allowed disabled:text-muted"
            onClick={importSnapshot}
            disabled={Boolean(importDisabledReason)}
          >
            {isImporting ? "Importing..." : "Import snapshot"}
          </button>
        </div>
        {importDisabledReason ? (
          <p className="mt-3 text-sm text-muted">{importDisabledReason}</p>
        ) : null}
        {resultMessage ? (
          <p className="mt-3 rounded border border-accent/30 bg-accent-soft p-3 text-sm text-accent">
            {resultMessage}
          </p>
        ) : null}
      </section>

      <section className="min-w-0 rounded-lg border border-border bg-surface p-5">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
          Validation preview
        </p>
        <h2 className="mt-3 text-xl font-semibold">Errors, warnings, and top rows</h2>
        {errors.length > 0 ? (
          <div className={errorPanelClass}>
            <p className={errorHeadingClass}>Errors - import blocked</p>
            <ul className="mt-2 list-inside list-disc text-sm leading-6 text-muted">
              {errors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          </div>
        ) : null}
        {warnings.length > 0 ? (
          <div className={warningPanelClass}>
            <p className={warningHeadingClass}>Warnings - import allowed after review</p>
            <ul className="mt-2 list-inside list-disc text-sm leading-6 text-muted">
              {warnings.map((warning) => (
                <li key={warning}>{warning}</li>
              ))}
            </ul>
          </div>
        ) : null}
        {preview ? (
          <div className="mt-5 grid gap-4">
            <dl className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <dt className="text-muted">Rows</dt>
                <dd className="mt-1 font-mono text-xs">{preview.rowCount}</dd>
              </div>
              <div>
                <dt className="text-muted">Total weight</dt>
                <dd className="mt-1 font-mono text-xs">
                  {formatPercent(preview.totalWeightPercent)}
                </dd>
              </div>
              <div>
                <dt className="text-muted">Duplicate tickers</dt>
                <dd className="mt-1 font-mono text-xs">
                  {preview.duplicateTickers.length}
                </dd>
              </div>
              <div>
                <dt className="text-muted">Blank sectors</dt>
                <dd className="mt-1 font-mono text-xs">
                  {preview.missingSectorCount}
                </dd>
              </div>
            </dl>
            <div className="max-w-full overflow-x-auto">
              <table className="min-w-[760px] border-collapse text-left text-sm">
                <thead className="border-b border-border text-xs uppercase tracking-[0.16em] text-muted">
                  <tr>
                    <th className="px-3 py-3 font-medium">Rank</th>
                    <th className="px-3 py-3 font-medium">Ticker</th>
                    <th className="px-3 py-3 font-medium">Company name</th>
                    <th className="px-3 py-3 font-medium">Sector</th>
                    <th className="px-3 py-3 text-right font-medium">Weight</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {preview.topRowsPreview.map((row) => (
                    <tr key={row.ticker}>
                      <td className="px-3 py-3 font-mono text-xs">
                        {row.rank}
                      </td>
                      <td className="px-3 py-3 font-mono text-xs text-accent">
                        {row.ticker}
                      </td>
                      <td className="px-3 py-3">{row.companyName}</td>
                      <td className="px-3 py-3 text-muted">
                        {row.sector ?? "Not available"}
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-xs">
                        {formatPercent(row.weightPercent)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <p className="mt-4 text-sm leading-6 text-muted">
            Validate a CSV snapshot to see normalized rows before import.
          </p>
        )}
      </section>

      <section className="min-w-0 rounded-lg border border-border bg-surface p-5">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
          Snapshot history
        </p>
        <h2 className="mt-3 text-xl font-semibold">Preserved imports</h2>
        <p className="mt-3 text-sm leading-6 text-muted">
          Old snapshots remain available for review. Active status only changes
          which proxy snapshot feeds the concentration dashboard.
        </p>
        <div className="mt-5 max-w-full overflow-x-auto">
          <table className="min-w-[1160px] border-collapse text-left text-sm">
            <thead className="border-b border-border text-xs uppercase tracking-[0.16em] text-muted">
              <tr>
                <th className="px-3 py-3 font-medium">Status</th>
                <th className="px-3 py-3 font-medium">Index</th>
                <th className="px-3 py-3 font-medium">Proxy</th>
                <th className="px-3 py-3 font-medium">Source</th>
                <th className="px-3 py-3 font-medium">Snapshot date</th>
                <th className="px-3 py-3 font-medium">Import date</th>
                <th className="px-3 py-3 text-right font-medium">Rows</th>
                <th className="px-3 py-3 text-right font-medium">
                  Total weight
                </th>
                <th className="px-3 py-3 font-medium">Limitation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {history.map((snapshot) => (
                <tr key={snapshot.id} className="align-top">
                  <td className="px-3 py-3">
                    <span
                      className={`rounded border px-2 py-1 font-mono text-[11px] uppercase tracking-[0.14em] ${statusBadgeClass(snapshot.status)}`}
                    >
                      {snapshot.status === "active"
                        ? "Active snapshot"
                        : snapshot.status}
                    </span>
                  </td>
                  <td className="px-3 py-3 font-mono text-xs">
                    {snapshot.indexCode}
                  </td>
                  <td className="px-3 py-3">
                    <span className="font-mono text-xs text-accent">
                      {snapshot.proxyInstrumentTicker ?? "Not provided"}
                    </span>
                    <br />
                    <span className="text-muted">
                      {snapshot.proxyInstrumentName ?? "Not provided"}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <span>{snapshot.sourceName}</span>
                    <br />
                    <span className="font-mono text-xs text-muted">
                      {snapshot.sourceType}
                    </span>
                    <br />
                    <span className="font-mono text-xs text-accent">
                      {snapshot.sourceUrl ?? snapshot.citationLabel}
                    </span>
                  </td>
                  <td className="px-3 py-3">{snapshot.snapshotDate}</td>
                  <td className="px-3 py-3">{snapshot.importDate}</td>
                  <td className="px-3 py-3 text-right font-mono text-xs">
                    {snapshot.holdingCount}
                  </td>
                  <td className="px-3 py-3 text-right font-mono text-xs">
                    {formatDecimalWeightAsPercent(snapshot.totalWeight)}
                  </td>
                  <td className="max-w-[320px] px-3 py-3 text-muted">
                    {snapshot.limitationNote}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {history.length === 0 ? (
          <p className="mt-4 text-sm leading-6 text-muted">
            No imported snapshots are stored yet.
          </p>
        ) : null}
      </section>
    </div>
  );
}
