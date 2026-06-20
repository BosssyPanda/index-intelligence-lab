import { parse } from "csv-parse/sync";

export const MAX_HOLDINGS_CSV_BYTES = 5 * 1024 * 1024;
export const MAX_HOLDINGS_CSV_ROWS = 10_000;

export const REQUIRED_HOLDINGS_CSV_COLUMNS = [
  "ticker",
  "companyName",
  "weightPercent",
] as const;

export const OPTIONAL_HOLDINGS_CSV_COLUMNS = [
  "sector",
  "industry",
  "rank",
  "exchange",
  "cik",
  "isFinancial",
] as const;

export type RequiredHoldingsCsvColumn =
  (typeof REQUIRED_HOLDINGS_CSV_COLUMNS)[number];
export type OptionalHoldingsCsvColumn =
  (typeof OPTIONAL_HOLDINGS_CSV_COLUMNS)[number];
export type HoldingsCsvColumn =
  | RequiredHoldingsCsvColumn
  | OptionalHoldingsCsvColumn;

export type RawHoldingsCsvRow = Partial<Record<HoldingsCsvColumn, string>> &
  Record<string, string | undefined>;

function byteLength(text: string) {
  return new TextEncoder().encode(text).byteLength;
}

function isBlankRow(row: RawHoldingsCsvRow) {
  return Object.values(row).every(
    (value) => typeof value !== "string" || value.trim().length === 0,
  );
}

function normalizeHeaders(headers: string[]) {
  const trimmedHeaders = headers.map((header) => header.trim());
  const missingColumns = REQUIRED_HOLDINGS_CSV_COLUMNS.filter(
    (column) => !trimmedHeaders.includes(column),
  );

  if (missingColumns.length > 0) {
    throw new Error(
      `Missing required CSV column${missingColumns.length === 1 ? "" : "s"}: ${missingColumns.join(", ")}.`,
    );
  }

  return trimmedHeaders;
}

export function parseHoldingsCsv(csvText: string): RawHoldingsCsvRow[] {
  if (byteLength(csvText) > MAX_HOLDINGS_CSV_BYTES) {
    throw new Error("CSV file is over the 5MB import limit.");
  }

  const rows = parse(csvText, {
    bom: true,
    columns: normalizeHeaders,
    relax_column_count: true,
    skip_empty_lines: true,
    trim: false,
  }) as RawHoldingsCsvRow[];

  const nonBlankRows = rows.filter((row) => !isBlankRow(row));

  if (nonBlankRows.length > MAX_HOLDINGS_CSV_ROWS) {
    throw new Error("CSV import cannot exceed 10,000 holdings rows.");
  }

  return nonBlankRows;
}
