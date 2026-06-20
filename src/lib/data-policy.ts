export const ALLOWED_SOURCE_TYPES = [
  "official_methodology",
  "etf_holdings_proxy",
  "issuer_filing_data",
  "academic_research",
  "market_price_volume",
  "manual_csv_import",
  "internal_project_reference",
] as const;

export const REQUIRED_DATA_PROVENANCE_FIELDS = [
  "source",
  "sourceUrlOrCitationLabel",
  "snapshotDate",
  "importDate",
  "limitationNote",
] as const;

export const ETF_PROXY_SNAPSHOT_LABEL =
  "ETF holdings proxy snapshot. This is not official licensed index constituent or weight data.";

export const ACCEPTED_DISCLAIMER_LANGUAGE = [
  "Educational market-structure research only.",
  "Scenario analysis, not investment advice.",
  "Model outputs are estimates based on stated inputs and assumptions.",
  "Proxy snapshots are not official licensed index data.",
] as const;

export const BANNED_FINANCE_LANGUAGE_EXAMPLES = [
  "buy",
  "sell",
  "hold",
  "strong buy",
  "strong sell",
  "price target",
  "expected upside",
  "market signal",
  "trade idea",
  "trade setup",
  "signal",
  "accumulate",
  "dump",
  "long idea",
  "short idea",
  "best stock",
  "winner",
  "undervalued",
  "overvalued",
  "guaranteed impact",
  "guaranteed inclusion",
  "will rise",
  "will fall",
  "will go up",
  "will enter the index",
  "exact passive demand",
] as const;

export type AllowedSourceType = (typeof ALLOWED_SOURCE_TYPES)[number];
export type RequiredDataProvenanceField =
  (typeof REQUIRED_DATA_PROVENANCE_FIELDS)[number];
