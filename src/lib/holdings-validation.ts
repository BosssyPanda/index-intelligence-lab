import { z } from "zod";
import type { RawHoldingsCsvRow } from "@/lib/holdings-csv";
import { type RequiredDataProvenanceField } from "@/lib/data-policy";
import { normalizeTicker, validateRequiredProvenance } from "@/lib/db-validation";

export const IMPORTABLE_INDEX_CODES = ["SP500", "NDX100", "DJIA", "RUT2000"] as const;
export const HOLDINGS_IMPORT_SOURCE_TYPES = [
  "etf_holdings_proxy",
  "manual_csv_import",
] as const;

export type ImportableIndexCode = (typeof IMPORTABLE_INDEX_CODES)[number];

export type HoldingsImportMetadata = {
  indexCode: string;
  proxyInstrumentTicker: string;
  proxyInstrumentName: string;
  sourceName: string;
  sourceType: string;
  sourceUrl?: string | null;
  citationLabel?: string | null;
  snapshotDate: string;
  limitationNote: string;
  makeActive: boolean;
};

export type NormalizedHoldingRow = {
  sourceRowNumber: number;
  ticker: string;
  companyName: string;
  weightPercent: number;
  weight: number;
  sector: string | null;
  industry: string | null;
  rank: number;
  exchange: string | null;
  cik: string | null;
  isFinancial: boolean | null;
};

export type HoldingsRowsValidation = {
  normalizedRows: NormalizedHoldingRow[];
  errors: string[];
  warnings: string[];
  totalWeightPercent: number;
  rowCount: number;
  duplicateTickers: string[];
  missingSectorCount: number;
  topRowsPreview: NormalizedHoldingRow[];
};

export type ImportMetadataValidation = {
  normalizedMetadata: HoldingsImportMetadata;
  errors: string[];
  warnings: string[];
};

const metadataSchema = z.object({
  indexCode: z.string(),
  proxyInstrumentTicker: z.string(),
  proxyInstrumentName: z.string(),
  sourceName: z.string(),
  sourceType: z.enum(HOLDINGS_IMPORT_SOURCE_TYPES),
  sourceUrl: z.string().optional().nullable(),
  citationLabel: z.string().optional().nullable(),
  snapshotDate: z.string(),
  limitationNote: z.string(),
  makeActive: z.boolean().default(true),
});

const provenanceErrorMessages: Record<RequiredDataProvenanceField, string> = {
  source: "sourceName is required.",
  sourceUrlOrCitationLabel: "source URL or citation label is required.",
  snapshotDate: "snapshotDate is required.",
  importDate: "importDate is required.",
  limitationNote: "limitationNote is required.",
};

function stringValue(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function optionalStringValue(value: unknown) {
  const trimmed = stringValue(value);
  return trimmed.length > 0 ? trimmed : null;
}

function parseNumber(value: string) {
  if (!/^-?\d+(\.\d+)?$/.test(value)) {
    return Number.NaN;
  }

  return Number(value);
}

function parseBoolean(value: string) {
  const normalized = value.trim().toLowerCase();

  if (normalized.length === 0) {
    return null;
  }

  if (["true", "yes", "1", "y"].includes(normalized)) {
    return true;
  }

  if (["false", "no", "0", "n"].includes(normalized)) {
    return false;
  }

  return null;
}

function isStrictIsoCalendarDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const parsed = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
}

function formatMetadataProvenanceError(error: string) {
  const prefix = "Missing required provenance field: ";

  if (!error.startsWith(prefix)) {
    return error;
  }

  const field = error.slice(prefix.length) as RequiredDataProvenanceField;

  return provenanceErrorMessages[field] ?? error;
}

export function normalizeWeightPercentToDecimal(value: string | number): number {
  const parsed = typeof value === "number" ? value : parseNumber(value.trim());

  if (!Number.isFinite(parsed)) {
    throw new Error("weightPercent must be a finite number.");
  }

  if (parsed < 0) {
    throw new Error("weightPercent cannot be negative.");
  }

  return parsed / 100;
}

export function calculateTotalWeightPercent(rows: RawHoldingsCsvRow[]) {
  return rows.reduce((sum, row) => {
    const rawWeight = stringValue(row.weightPercent);
    const parsedWeight = parseNumber(rawWeight);

    return Number.isFinite(parsedWeight) && parsedWeight >= 0
      ? sum + parsedWeight
      : sum;
  }, 0);
}

export function detectDuplicateTickers(rows: RawHoldingsCsvRow[]) {
  const seen = new Set<string>();
  const duplicates = new Set<string>();

  for (const row of rows) {
    const rawTicker = stringValue(row.ticker);

    if (!rawTicker) {
      continue;
    }

    const ticker = normalizeTicker(rawTicker);

    if (seen.has(ticker)) {
      duplicates.add(ticker);
    }

    seen.add(ticker);
  }

  return [...duplicates].sort();
}

export function normalizeHoldingsRow(
  row: RawHoldingsCsvRow,
  index: number,
  generatedRank: number,
): NormalizedHoldingRow | { errors: string[] } {
  const rowLabel = `Row ${index + 2}`;
  const errors: string[] = [];
  const ticker = normalizeTicker(stringValue(row.ticker));
  const companyName = stringValue(row.companyName);
  const rawWeight = stringValue(row.weightPercent);
  const sector = optionalStringValue(row.sector);
  const rawRank = stringValue(row.rank);
  const rawIsFinancial = stringValue(row.isFinancial);
  let weightPercent = Number.NaN;
  let weight = Number.NaN;
  let rank = generatedRank;
  let isFinancial: boolean | null = null;

  if (!ticker) {
    errors.push(`${rowLabel}: ticker is required.`);
  }

  if (!companyName) {
    errors.push(`${rowLabel}: companyName is required.`);
  }

  if (!rawWeight) {
    errors.push(`${rowLabel}: weightPercent is required.`);
  } else {
    weightPercent = parseNumber(rawWeight);

    if (!Number.isFinite(weightPercent)) {
      errors.push(`${rowLabel}: weightPercent must be a finite number.`);
    } else if (weightPercent < 0) {
      errors.push(`${rowLabel}: weightPercent cannot be negative.`);
    } else {
      weight = normalizeWeightPercentToDecimal(weightPercent);
    }
  }

  if (rawRank) {
    const parsedRank = Number(rawRank);

    if (Number.isInteger(parsedRank) && parsedRank > 0) {
      rank = parsedRank;
    } else {
      errors.push(`${rowLabel}: rank must be a positive integer when provided.`);
    }
  }

  if (rawIsFinancial) {
    const parsedIsFinancial = parseBoolean(rawIsFinancial);

    if (parsedIsFinancial === null) {
      errors.push(
        `${rowLabel}: isFinancial must be true or false when provided.`,
      );
    } else {
      isFinancial = parsedIsFinancial;
    }
  }

  if (errors.length > 0) {
    return { errors };
  }

  return {
    sourceRowNumber: index + 2,
    ticker,
    companyName,
    weightPercent,
    weight,
    sector,
    industry: optionalStringValue(row.industry),
    rank,
    exchange: optionalStringValue(row.exchange),
    cik: optionalStringValue(row.cik),
    isFinancial,
  };
}

export function validateHoldingsRows(
  rows: RawHoldingsCsvRow[],
): HoldingsRowsValidation {
  const errors: string[] = [];
  const warnings: string[] = [];
  const duplicateTickers = detectDuplicateTickers(rows);
  const generatedRanks = new Map<number, number>();
  const sortedRowIndexes = [...rows.keys()].sort((a, b) => {
    const aWeight = parseNumber(stringValue(rows[a]?.weightPercent));
    const bWeight = parseNumber(stringValue(rows[b]?.weightPercent));
    return (Number.isFinite(bWeight) ? bWeight : -1) - (Number.isFinite(aWeight) ? aWeight : -1);
  });
  const normalizedRows: NormalizedHoldingRow[] = [];

  sortedRowIndexes.forEach((rowIndex, rankIndex) => {
    generatedRanks.set(rowIndex, rankIndex + 1);
  });

  for (const [index, row] of rows.entries()) {
    const normalized = normalizeHoldingsRow(
      row,
      index,
      generatedRanks.get(index) ?? index + 1,
    );

    if ("errors" in normalized) {
      errors.push(...normalized.errors);
    } else {
      normalizedRows.push(normalized);
    }
  }

  if (duplicateTickers.length > 0) {
    errors.push(`Duplicate ticker rows are not allowed: ${duplicateTickers.join(", ")}.`);
  }

  const missingSectorCount = normalizedRows.filter((row) => !row.sector).length;

  if (missingSectorCount > 0) {
    warnings.push(
      `${missingSectorCount} row${missingSectorCount === 1 ? "" : "s"} have blank sector metadata.`,
    );
  }

  const totalWeightPercent = normalizedRows.reduce(
    (sum, row) => sum + row.weightPercent,
    0,
  );

  if (errors.length === 0) {
    const allWeightsLookDecimal =
      normalizedRows.length > 0 &&
      normalizedRows.every((row) => row.weightPercent <= 1) &&
      totalWeightPercent >= 0.95 &&
      totalWeightPercent <= 1.05;

    if (allWeightsLookDecimal) {
      errors.push(
        "CSV appears to use decimal weights. Use percentage-point weightPercent inputs, where 5.25 means 5.25%.",
      );
    } else if (totalWeightPercent < 95 || totalWeightPercent > 105) {
      errors.push(
        `Total weight ${totalWeightPercent.toFixed(2)} must be between 95 and 105 percentage points.`,
      );
    } else if (totalWeightPercent < 99 || totalWeightPercent > 101) {
      warnings.push(
        `Total weight ${totalWeightPercent.toFixed(2)} is inside the accepted 95 to 105 range but outside 99 to 101.`,
      );
    }
  }

  const topRowsPreview = [...normalizedRows]
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 10);

  return {
    normalizedRows,
    errors,
    warnings,
    totalWeightPercent,
    rowCount: normalizedRows.length,
    duplicateTickers,
    missingSectorCount,
    topRowsPreview,
  };
}

export function validateImportMetadata(
  metadata: Partial<HoldingsImportMetadata>,
): ImportMetadataValidation {
  const parsed = metadataSchema.safeParse({
    indexCode: stringValue(metadata.indexCode),
    proxyInstrumentTicker: normalizeTicker(
      stringValue(metadata.proxyInstrumentTicker),
    ),
    proxyInstrumentName: stringValue(metadata.proxyInstrumentName),
    sourceName: stringValue(metadata.sourceName),
    sourceType: stringValue(metadata.sourceType) || "etf_holdings_proxy",
    sourceUrl: optionalStringValue(metadata.sourceUrl),
    citationLabel: optionalStringValue(metadata.citationLabel),
    snapshotDate: stringValue(metadata.snapshotDate),
    limitationNote: stringValue(metadata.limitationNote),
    makeActive: metadata.makeActive !== false,
  });
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!parsed.success) {
    return {
      normalizedMetadata: {
        indexCode: "",
        proxyInstrumentTicker: "",
        proxyInstrumentName: "",
        sourceName: "",
        sourceType: "etf_holdings_proxy",
        sourceUrl: null,
        citationLabel: null,
        snapshotDate: "",
        limitationNote: "",
        makeActive: true,
      },
      errors: parsed.error.issues.map((issue) => issue.message),
      warnings,
    };
  }

  const normalizedMetadata = parsed.data;

  if (!IMPORTABLE_INDEX_CODES.includes(normalizedMetadata.indexCode as ImportableIndexCode)) {
    errors.push(
      `indexCode must be one of ${IMPORTABLE_INDEX_CODES.join(", ")}.`,
    );
  }

  if (!normalizedMetadata.proxyInstrumentTicker) {
    errors.push("proxyInstrumentTicker is required.");
  }

  if (!normalizedMetadata.proxyInstrumentName) {
    errors.push("proxyInstrumentName is required.");
  }

  const provenance = validateRequiredProvenance({
    source: normalizedMetadata.sourceName,
    sourceUrlOrCitationLabel:
      normalizedMetadata.sourceUrl ?? normalizedMetadata.citationLabel,
    snapshotDate: normalizedMetadata.snapshotDate,
    importDate: new Date().toISOString().slice(0, 10),
    limitationNote: normalizedMetadata.limitationNote,
  });

  errors.push(...provenance.errors.map(formatMetadataProvenanceError));

  if (
    normalizedMetadata.snapshotDate &&
    !isStrictIsoCalendarDate(normalizedMetadata.snapshotDate)
  ) {
    errors.push("snapshotDate must be a real YYYY-MM-DD calendar date.");
  }

  if (
    normalizedMetadata.snapshotDate &&
    isStrictIsoCalendarDate(normalizedMetadata.snapshotDate)
  ) {
    const snapshotDate = new Date(`${normalizedMetadata.snapshotDate}T00:00:00.000Z`);
    const today = new Date();
    const todayUtc = Date.UTC(
      today.getUTCFullYear(),
      today.getUTCMonth(),
      today.getUTCDate(),
    );

    if (snapshotDate.getTime() > todayUtc) {
      errors.push("snapshotDate cannot be in the future.");
    }
  }

  if (
    normalizedMetadata.sourceType === "etf_holdings_proxy" &&
    !normalizedMetadata.limitationNote.toLowerCase().includes("not official")
  ) {
    warnings.push(
      "Proxy limitation note should state that the snapshot is not official licensed index constituent data.",
    );
  }

  return {
    normalizedMetadata,
    errors,
    warnings,
  };
}
