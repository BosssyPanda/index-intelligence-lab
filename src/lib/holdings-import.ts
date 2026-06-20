import { getPrismaClient } from "@/lib/db";
import { parseHoldingsCsv } from "@/lib/holdings-csv";
import {
  type HoldingsImportMetadata,
  type HoldingsRowsValidation,
  type ImportMetadataValidation,
  type NormalizedHoldingRow,
  validateHoldingsRows,
  validateImportMetadata,
} from "@/lib/holdings-validation";
import type { PrismaClient } from "@/generated/prisma/client";

export const DEFAULT_HOLDINGS_LIMITATION_NOTE =
  "Proxy holdings snapshot manually imported for educational market-structure analysis. Not official licensed index constituent data.";

export const ETF_PROXY_SOURCE_LIMITATION_NOTE =
  "ETF holdings proxy snapshot. This is not official licensed index constituent or weight data. Proxy holdings may differ from the underlying index because of sampling, cash positions, derivatives, timing, corporate actions, fund operations, or disclosure lag.";

export type HoldingsImportPreview = HoldingsRowsValidation &
  ImportMetadataValidation & {
    ok: boolean;
  };

export type HoldingsImportResult = {
  ok: boolean;
  snapshotId: string;
  warnings: string[];
};

export type SnapshotHistoryItem = {
  id: string;
  indexCode: string;
  indexName: string;
  proxyInstrumentTicker: string | null;
  proxyInstrumentName: string | null;
  sourceName: string;
  sourceType: string;
  sourceUrl: string | null;
  citationLabel: string;
  snapshotDate: string;
  importDate: string;
  status: string;
  isProxyData: boolean;
  isOfficialIndexData: boolean;
  limitationNote: string;
  totalWeight: number | null;
  holdingCount: number;
};

type HoldingsImportClient = PrismaClient;

function formatDate(date: Date | string) {
  const parsed = date instanceof Date ? date : new Date(date);
  return parsed.toISOString().slice(0, 10);
}

function slugPart(value: string) {
  return value
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 80);
}

export function buildCitationLabel(metadata: HoldingsImportMetadata) {
  if (metadata.citationLabel?.trim()) {
    return slugPart(metadata.citationLabel);
  }

  return slugPart(
    [
      "CSV",
      metadata.sourceName,
      metadata.indexCode,
      metadata.proxyInstrumentTicker,
      metadata.snapshotDate,
    ].join("_"),
  );
}

export function buildSnapshotKey(metadata: HoldingsImportMetadata) {
  return [
    "holding-snapshot",
    slugPart(metadata.indexCode).toLowerCase(),
    slugPart(metadata.proxyInstrumentTicker).toLowerCase(),
    metadata.snapshotDate,
    buildCitationLabel(metadata).toLowerCase(),
  ].join("-");
}

export function buildImportPreview(
  csvText: string,
  metadata: Partial<HoldingsImportMetadata>,
): HoldingsImportPreview {
  const metadataValidation = validateImportMetadata(metadata);

  try {
    const rows = parseHoldingsCsv(csvText);
    const rowValidation = validateHoldingsRows(rows);
    const errors = [...metadataValidation.errors, ...rowValidation.errors];
    const warnings = [...metadataValidation.warnings, ...rowValidation.warnings];

    return {
      ...metadataValidation,
      ...rowValidation,
      errors,
      warnings,
      ok: errors.length === 0,
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "CSV could not be parsed.";

    return {
      ...metadataValidation,
      normalizedRows: [],
      errors: [...metadataValidation.errors, message],
      warnings: [...metadataValidation.warnings],
      totalWeightPercent: 0,
      rowCount: 0,
      duplicateTickers: [],
      missingSectorCount: 0,
      topRowsPreview: [],
      ok: false,
    };
  }
}

function metadataFromPreview(
  preview: HoldingsImportPreview,
  fallback: Partial<HoldingsImportMetadata>,
) {
  const metadataValidation = validateImportMetadata({
    ...fallback,
    ...preview.normalizedMetadata,
  });

  if (metadataValidation.errors.length > 0) {
    throw new Error(
      `Import validation failed: ${metadataValidation.errors.join(" ")}`,
    );
  }

  return metadataValidation.normalizedMetadata;
}

function serializableTopRows(rows: NormalizedHoldingRow[]) {
  return rows.slice(0, 10).map((row) => ({
    ticker: row.ticker,
    companyName: row.companyName,
    weightPercent: row.weightPercent,
    rank: row.rank,
  }));
}

function normalizeOptionalUrl(value: string | null | undefined) {
  const normalized = value?.trim() ?? "";
  return normalized.length > 0 ? normalized : null;
}

function sourceMetadataConflictMessage(citationLabel: string) {
  return [
    `Import validation failed: citationLabel ${citationLabel} already exists with different source metadata.`,
    "Use the existing source metadata exactly or choose a new citation label for a distinct source.",
  ].join(" ");
}

export async function importHoldingsSnapshot(
  preview: HoldingsImportPreview,
  metadataInput: Partial<HoldingsImportMetadata>,
  client: HoldingsImportClient = getPrismaClient(),
): Promise<HoldingsImportResult> {
  const metadata = metadataFromPreview(preview, metadataInput);

  if (!preview.ok || preview.errors.length > 0) {
    throw new Error(`Import validation failed: ${preview.errors.join(" ")}`);
  }

  if (preview.normalizedRows.length === 0) {
    throw new Error("Import validation failed: CSV contains no holdings rows.");
  }

  const citationLabel = buildCitationLabel(metadata);
  const snapshotKey = buildSnapshotKey(metadata);
  const snapshotDate = new Date(`${metadata.snapshotDate}T00:00:00.000Z`);
  const importDate = new Date();
  const proxyInstrumentTicker = metadata.proxyInstrumentTicker;
  const sourceUrl = normalizeOptionalUrl(metadata.sourceUrl);

  const result = await client.$transaction(async (tx) => {
    const index = await tx.index.findUnique({
      where: { code: metadata.indexCode },
      select: { id: true, code: true },
    });

    if (!index) {
      throw new Error(`Import validation failed: unknown indexCode ${metadata.indexCode}.`);
    }

    const existingSource = await tx.dataSource.findUnique({
      where: { citationLabel },
      select: {
        id: true,
        name: true,
        sourceType: true,
        url: true,
      },
    });

    if (
      existingSource &&
      (existingSource.name !== metadata.sourceName ||
        existingSource.sourceType !== metadata.sourceType ||
        normalizeOptionalUrl(existingSource.url) !== sourceUrl)
    ) {
      throw new Error(sourceMetadataConflictMessage(citationLabel));
    }

    const source =
      existingSource ??
      (await tx.dataSource.create({
        data: {
          name: metadata.sourceName,
          sourceType: metadata.sourceType,
          publisher: metadata.sourceName,
          url: sourceUrl,
          citationLabel,
          accessType: "manual_csv_upload",
          licenseNote:
            "Owner-provided source metadata for an educational proxy snapshot. Review source permissions before public use.",
          reliabilityTier: "proxy_snapshot_owner_review",
          limitationNote: ETF_PROXY_SOURCE_LIMITATION_NOTE,
        },
        select: { id: true },
      }));

    const snapshot = await tx.holdingSnapshot.create({
      data: {
        snapshotKey,
        indexId: index.id,
        sourceId: source.id,
        proxyInstrumentTicker,
        proxyInstrumentName: metadata.proxyInstrumentName,
        snapshotDate,
        importDate,
        totalWeight: preview.totalWeightPercent / 100,
        status: "imported_review",
        isProxyData: true,
        isOfficialIndexData: false,
        limitationNote: metadata.limitationNote,
      },
      select: { id: true },
    });

    for (const row of preview.normalizedRows) {
      const updateData = {
        companyName: row.companyName,
        ...(row.exchange ? { exchange: row.exchange } : {}),
        ...(row.sector ? { sector: row.sector } : {}),
        ...(row.industry ? { industry: row.industry } : {}),
        ...(row.cik ? { cik: row.cik } : {}),
        ...(row.isFinancial !== null ? { isFinancial: row.isFinancial } : {}),
      };
      const security = await tx.security.upsert({
        where: { ticker: row.ticker },
        update: updateData,
        create: {
          ticker: row.ticker,
          companyName: row.companyName,
          exchange: row.exchange,
          sector: row.sector,
          industry: row.industry,
          cik: row.cik,
          isFinancial: row.isFinancial ?? false,
        },
        select: { id: true },
      });

      await tx.holding.create({
        data: {
          snapshotId: snapshot.id,
          securityId: security.id,
          ticker: row.ticker,
          companyName: row.companyName,
          sector: row.sector,
          weight: row.weight,
          rank: row.rank,
        },
      });
    }

    if (metadata.makeActive) {
      await tx.holdingSnapshot.updateMany({
        where: {
          indexId: index.id,
          proxyInstrumentTicker,
          status: "active",
          id: { not: snapshot.id },
        },
        data: { status: "archived" },
      });

      await tx.holdingSnapshot.update({
        where: { id: snapshot.id },
        data: { status: "active" },
      });
    }

    await tx.adminAuditLog.create({
      data: {
        action: "holding_snapshot_import",
        entityType: "HoldingSnapshot",
        entityId: snapshot.id,
        detailJson: JSON.stringify({
          indexCode: metadata.indexCode,
          proxyInstrumentTicker,
          snapshotDate: metadata.snapshotDate,
          sourceName: metadata.sourceName,
          rowCount: preview.rowCount,
          totalWeightPercent: preview.totalWeightPercent,
          warnings: preview.warnings,
          topRowsPreview: serializableTopRows(preview.topRowsPreview),
        }),
      },
    });

    return snapshot;
  });

  return {
    ok: true,
    snapshotId: result.id,
    warnings: preview.warnings,
  };
}

function decimalToNumber(value: unknown): number | null {
  if (value === null || value === undefined) {
    return null;
  }

  if (typeof value === "number") {
    return value;
  }

  if (
    typeof value === "object" &&
    "toString" in value &&
    typeof value.toString === "function"
  ) {
    return Number(value.toString());
  }

  return Number(value);
}

export async function listSnapshotHistory(
  client: HoldingsImportClient = getPrismaClient(),
): Promise<SnapshotHistoryItem[]> {
  const snapshots = await client.holdingSnapshot.findMany({
    orderBy: [
      { importDate: "desc" },
      { snapshotDate: "desc" },
      { createdAt: "desc" },
    ],
    take: 50,
    include: {
      index: { select: { code: true, name: true } },
      source: {
        select: {
          name: true,
          sourceType: true,
          url: true,
          citationLabel: true,
        },
      },
      _count: { select: { holdings: true } },
    },
  });

  return snapshots.map((snapshot) => ({
    id: snapshot.id,
    indexCode: snapshot.index.code,
    indexName: snapshot.index.name,
    proxyInstrumentTicker: snapshot.proxyInstrumentTicker,
    proxyInstrumentName: snapshot.proxyInstrumentName,
    sourceName: snapshot.source.name,
    sourceType: snapshot.source.sourceType,
    sourceUrl: snapshot.source.url,
    citationLabel: snapshot.source.citationLabel,
    snapshotDate: formatDate(snapshot.snapshotDate),
    importDate: formatDate(snapshot.importDate),
    status: snapshot.status,
    isProxyData: snapshot.isProxyData,
    isOfficialIndexData: snapshot.isOfficialIndexData,
    limitationNote: snapshot.limitationNote,
    totalWeight: decimalToNumber(snapshot.totalWeight),
    holdingCount: snapshot._count.holdings,
  }));
}

export async function listImportableIndexes(
  client: HoldingsImportClient = getPrismaClient(),
) {
  return client.index.findMany({
    orderBy: { code: "asc" },
    select: { code: true, name: true, family: true },
  });
}
