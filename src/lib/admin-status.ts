import { getAllResearchPosts } from "@/lib/research";
import { validateHoldingWeights } from "@/lib/concentration";
import { getPrismaClient } from "@/lib/db";
import {
  classifySnapshotFreshness,
  classifyWeightQuality,
  type SnapshotFreshness,
  type SnapshotFreshnessStatus,
  type WeightQuality,
  type WeightQualityStatus,
} from "@/lib/snapshot-quality";
import type { PrismaClient } from "@/generated/prisma/client";

export { classifySnapshotFreshness, classifyWeightQuality } from "@/lib/snapshot-quality";
export type {
  SnapshotFreshness,
  SnapshotFreshnessStatus,
  WeightQuality,
  WeightQualityStatus,
} from "@/lib/snapshot-quality";

export type AdminStatusLevel = "ready" | "warning" | "missing";

export type SnapshotStatusItem = {
  id: string;
  indexCode: string;
  indexName: string;
  proxyInstrumentTicker: string | null;
  proxyInstrumentName: string | null;
  sourceName: string;
  sourceType: string;
  sourceUrl: string | null;
  citationLabel: string;
  sourceLimitationNote: string;
  snapshotDate: string;
  importDate: string;
  totalWeight: number | null;
  computedTotalWeight: number | null;
  storedVsComputedWeightDifference: number | null;
  holdingCount: number;
  holdingWeightErrors: string[];
  holdingWeightWarnings: string[];
  status: string;
  isProxyData: boolean;
  isOfficialIndexData: boolean;
  limitationNote: string;
  freshness: SnapshotFreshness;
  weightQuality: WeightQuality;
  computedWeightQuality: WeightQuality;
  isPrimaryDashboardSnapshot: boolean;
  v1Eligible: boolean;
};

export type V1ReadinessItem = {
  label: string;
  status: AdminStatusLevel;
  detail: string;
};

export type AdminDashboardStatus = {
  databaseOk: boolean;
  seedDataOk: boolean;
  generatedAt: string;
  activeSnapshots: SnapshotStatusItem[];
  warnings: string[];
  readinessChecklist: V1ReadinessItem[];
};

type AdminStatusClient = PrismaClient;

function formatDate(date: Date | string) {
  const parsed = date instanceof Date ? date : new Date(date);
  if (!Number.isFinite(parsed.getTime())) {
    return "invalid date";
  }

  return parsed.toISOString().slice(0, 10);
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

function isValidDateLabel(value: string) {
  return Number.isFinite(new Date(`${value}T00:00:00.000Z`).getTime());
}

function isWithinStoredWeightTolerance(
  stored: number | null,
  computed: number | null,
) {
  if (stored === null || computed === null) {
    return false;
  }

  return Math.abs(stored - computed) <= 0.0001;
}

export function getMissingDataWarnings(
  activeSnapshots: SnapshotStatusItem[],
  status: { databaseOk: boolean; seedDataOk: boolean },
) {
  const warnings: string[] = [];

  if (!status.databaseOk) {
    warnings.push("Database connection problem. Admin status could not be fully loaded.");
  }

  if (!status.seedDataOk) {
    warnings.push("Seed data is missing. Run the project seed before V1 review.");
  }

  if (activeSnapshots.length === 0) {
    warnings.push("No active holdings snapshots are available.");
  }

  for (const snapshot of activeSnapshots) {
    const label = snapshot.indexCode;

    if (snapshot.holdingCount === 0) {
      warnings.push(`${label} has no imported holdings.`);
    }

    if (snapshot.freshness.status === "stale") {
      warnings.push(`${label} snapshot is stale.`);
    }

    if (!snapshot.sourceUrl && !snapshot.citationLabel) {
      warnings.push(`${label} is missing source URL or citation label.`);
    }

    if (!snapshot.sourceName.trim()) {
      warnings.push(`${label} is missing source name.`);
    }

    if (!snapshot.sourceType.trim()) {
      warnings.push(`${label} is missing source type.`);
    }

    if (!snapshot.limitationNote.trim()) {
      warnings.push(`${label} is missing a limitation note.`);
    }

    if (!snapshot.sourceLimitationNote.trim()) {
      warnings.push(`${label} is missing a source limitation note.`);
    }

    if (!snapshot.isProxyData || snapshot.isOfficialIndexData) {
      warnings.push(
        `${label} active snapshot must be proxy data and not official index data.`,
      );
    }

    if (snapshot.freshness.status === "missing") {
      warnings.push(`${label} snapshot date is missing, invalid, or in the future.`);
    }

    if (!isValidDateLabel(snapshot.importDate)) {
      warnings.push(`${label} import date is missing or invalid.`);
    }

    if (snapshot.weightQuality.status === "missing") {
      warnings.push(`${label} total weight is missing.`);
    }

    if (snapshot.weightQuality.status === "warning") {
      warnings.push(`${label} total weight is outside the ideal 99 to 101 range.`);
    }

    if (snapshot.weightQuality.status === "invalid") {
      warnings.push(`${label} total weight is outside the accepted 95 to 105 range.`);
    }

    if (snapshot.computedWeightQuality.status === "invalid") {
      warnings.push(
        `${label} imported holding rows sum outside the accepted 95 to 105 range.`,
      );
    }

    if (snapshot.holdingWeightErrors.length > 0) {
      warnings.push(`${label} has invalid imported holding weights.`);
    }

    if (
      snapshot.storedVsComputedWeightDifference !== null &&
      Math.abs(snapshot.storedVsComputedWeightDifference) > 0.0001
    ) {
      warnings.push(`${label} stored total weight differs from imported rows.`);
    }

    if (snapshot.holdingCount > 0 && !snapshot.isPrimaryDashboardSnapshot) {
      warnings.push(
        `${label} is active but is not the primary proxy snapshot used by the concentration dashboard.`,
      );
    }

    if (!snapshot.v1Eligible) {
      warnings.push(`${label} active snapshot is not V1 eligible for dashboard readiness.`);
    }
  }

  return warnings;
}

export function getV1ReadinessChecklist(input: {
  databaseOk?: boolean;
  seedDataOk?: boolean;
  hasActiveSnapshots: boolean;
  hasEligibleSnapshots?: boolean;
  adminProtected: boolean;
  researchPostCount: number;
  hasPackageChecks: boolean;
}): V1ReadinessItem[] {
  const databaseOk = input.databaseOk ?? true;
  const seedDataOk = input.seedDataOk ?? true;
  const hasEligibleSnapshots = input.hasEligibleSnapshots ?? input.hasActiveSnapshots;
  const databaseDependentReady = databaseOk && seedDataOk;

  return [
    {
      label: "Database connection",
      status: databaseOk ? "ready" : "missing",
      detail: databaseOk
        ? "Prisma can read V1 status data."
        : "Database access failed closed; admin status is incomplete.",
    },
    {
      label: "Seed data",
      status: seedDataOk ? "ready" : "missing",
      detail: seedDataOk
        ? "Core index and source records are present."
        : "Core index or source records are missing.",
    },
    {
      label: "Methodology page",
      status: "ready",
      detail: "Public methodology and source discipline pages are available.",
    },
    {
      label: "Concentration dashboard",
      status: databaseDependentReady && hasEligibleSnapshots ? "ready" : "warning",
      detail:
        databaseDependentReady && hasEligibleSnapshots
          ? "Dashboard can use the primary eligible imported proxy snapshot."
          : "Dashboard will use fallback data until database status and a primary eligible proxy snapshot are available.",
    },
    {
      label: "CSV snapshot importer",
      status: databaseOk ? "ready" : "warning",
      detail: databaseOk
        ? "Manual proxy snapshot importer is available behind admin protection."
        : "Importer requires database access before it can write snapshots.",
    },
    {
      label: "Passive flow model",
      status: databaseOk ? "ready" : "warning",
      detail: databaseOk
        ? "Scenario-based passive flow model remains public and labels proxy snapshot context quality."
        : "Manual assumptions can render, but database proxy context cannot be checked.",
    },
    {
      label: "Research archive",
      status: input.researchPostCount > 0 ? "ready" : "missing",
      detail: `${input.researchPostCount} local research note${input.researchPostCount === 1 ? "" : "s"} found.`,
    },
    {
      label: "Admin protection",
      status: input.adminProtected ? "ready" : "missing",
      detail: input.adminProtected
        ? "Admin routes require a signed local session."
        : "Admin protection is not configured.",
    },
    {
      label: "Tests/build status",
      status: input.hasPackageChecks ? "warning" : "missing",
      detail: input.hasPackageChecks
        ? "Run npm run test, npm run lint, npm run build, and npm run test:e2e for the V1 audit."
        : "Package validation scripts are missing.",
    },
  ];
}

export async function getSnapshotStatusSummary(
  client?: AdminStatusClient,
  now = new Date(),
): Promise<SnapshotStatusItem[]> {
  const prismaClient = client ?? getPrismaClient();
  const snapshots = await prismaClient.holdingSnapshot.findMany({
    where: { status: "active" },
    orderBy: [
      { snapshotDate: "desc" },
      { importDate: "desc" },
      { createdAt: "desc" },
    ],
    include: {
      index: { select: { code: true, name: true } },
      source: {
        select: {
          name: true,
          sourceType: true,
          url: true,
          citationLabel: true,
          limitationNote: true,
        },
      },
      _count: { select: { holdings: true } },
      holdings: {
        select: {
          ticker: true,
          weight: true,
        },
      },
    },
  });

  const primaryDashboardSnapshotId =
    snapshots.find(
      (snapshot) =>
        snapshot.status === "active" &&
        snapshot.isProxyData &&
        !snapshot.isOfficialIndexData &&
        snapshot._count.holdings > 0,
    )?.id ?? null;

  return snapshots.map((snapshot) => {
    const totalWeight = decimalToNumber(snapshot.totalWeight);
    const snapshotDate = formatDate(snapshot.snapshotDate);
    const importDate = formatDate(snapshot.importDate);
    const freshness = classifySnapshotFreshness(snapshotDate, now);
    const weightQuality = classifyWeightQuality(totalWeight);
    const holdingWeights = snapshot.holdings.map((holding) => ({
      ticker: holding.ticker,
      weight: decimalToNumber(holding.weight),
    }));
    const holdingValidation = validateHoldingWeights(holdingWeights);
    const computedTotalWeight =
      snapshot._count.holdings > 0 ? holdingValidation.totalWeight : null;
    const computedWeightQuality = classifyWeightQuality(computedTotalWeight);
    const storedVsComputedWeightDifference =
      totalWeight !== null && computedTotalWeight !== null
        ? totalWeight - computedTotalWeight
        : null;
    const isPrimaryDashboardSnapshot = snapshot.id === primaryDashboardSnapshotId;
    const hasProvenance = Boolean(
      snapshot.source.name.trim() &&
        snapshot.source.sourceType.trim() &&
        (snapshot.source.url || snapshot.source.citationLabel) &&
        snapshot.limitationNote.trim() &&
        snapshot.source.limitationNote.trim(),
    );
    const importDateIsValid = isValidDateLabel(importDate);
    const storedWeightMatchesRows = isWithinStoredWeightTolerance(
      totalWeight,
      computedTotalWeight,
    );
    const v1Eligible =
      snapshot.status === "active" &&
      snapshot.isProxyData &&
      !snapshot.isOfficialIndexData &&
      isPrimaryDashboardSnapshot &&
      snapshot._count.holdings > 0 &&
      hasProvenance &&
      importDateIsValid &&
      holdingValidation.ok &&
      storedWeightMatchesRows &&
      (freshness.status === "fresh" || freshness.status === "aging") &&
      (weightQuality.status === "clean" || weightQuality.status === "warning") &&
      (computedWeightQuality.status === "clean" ||
        computedWeightQuality.status === "warning");

    return {
      id: snapshot.id,
      indexCode: snapshot.index.code,
      indexName: snapshot.index.name,
      proxyInstrumentTicker: snapshot.proxyInstrumentTicker,
      proxyInstrumentName: snapshot.proxyInstrumentName,
      sourceName: snapshot.source.name,
      sourceType: snapshot.source.sourceType,
      sourceUrl: snapshot.source.url,
      citationLabel: snapshot.source.citationLabel,
      sourceLimitationNote: snapshot.source.limitationNote,
      snapshotDate,
      importDate,
      totalWeight,
      computedTotalWeight,
      storedVsComputedWeightDifference,
      holdingCount: snapshot._count.holdings,
      holdingWeightErrors: holdingValidation.errors,
      holdingWeightWarnings: holdingValidation.warnings,
      status: snapshot.status,
      isProxyData: snapshot.isProxyData,
      isOfficialIndexData: snapshot.isOfficialIndexData,
      limitationNote: snapshot.limitationNote,
      freshness,
      weightQuality,
      computedWeightQuality,
      isPrimaryDashboardSnapshot,
      v1Eligible,
    };
  });
}

export async function getAdminDashboardStatus(
  client?: AdminStatusClient,
  now = new Date(),
): Promise<AdminDashboardStatus> {
  try {
    const prismaClient = client ?? getPrismaClient();
    const [activeSnapshots, indexCount, dataSourceCount] = await Promise.all([
      getSnapshotStatusSummary(prismaClient, now),
      prismaClient.index.count(),
      prismaClient.dataSource.count(),
    ]);
    const seedDataOk = indexCount > 0 && dataSourceCount > 0;
    const hasEligiblePrimarySnapshot = activeSnapshots.some(
      (snapshot) => snapshot.isPrimaryDashboardSnapshot && snapshot.v1Eligible,
    );
    const readinessChecklist = getV1ReadinessChecklist({
      databaseOk: true,
      seedDataOk,
      hasActiveSnapshots: activeSnapshots.length > 0,
      hasEligibleSnapshots: hasEligiblePrimarySnapshot,
      adminProtected: true,
      researchPostCount: getAllResearchPosts().length,
      hasPackageChecks: true,
    });

    return {
      databaseOk: true,
      seedDataOk,
      generatedAt: now.toISOString(),
      activeSnapshots,
      warnings: getMissingDataWarnings(activeSnapshots, {
        databaseOk: true,
        seedDataOk,
      }),
      readinessChecklist,
    };
  } catch {
    const activeSnapshots: SnapshotStatusItem[] = [];
    const readinessChecklist = getV1ReadinessChecklist({
      databaseOk: false,
      seedDataOk: false,
      hasActiveSnapshots: false,
      hasEligibleSnapshots: false,
      adminProtected: true,
      researchPostCount: getAllResearchPosts().length,
      hasPackageChecks: true,
    });

    return {
      databaseOk: false,
      seedDataOk: false,
      generatedAt: now.toISOString(),
      activeSnapshots,
      warnings: getMissingDataWarnings(activeSnapshots, {
        databaseOk: false,
        seedDataOk: false,
      }),
      readinessChecklist,
    };
  }
}
