import { getPrismaClient } from "@/lib/db";
import type { PrismaClient } from "@/generated/prisma/client";
import {
  calculateEffectiveNumberOfStocks,
  calculateHHI,
  calculateTop10Weight,
  calculateTop5Weight,
  sortHoldingsByWeight,
  validateHoldingWeights,
} from "@/lib/concentration";
import { ETF_PROXY_SNAPSHOT_LABEL } from "@/lib/data-policy";
import { validateRequiredProvenance } from "@/lib/db-validation";

export type ConcentrationPrismaClient = Pick<PrismaClient, "holdingSnapshot">;

export type ConcentrationHolding = {
  rank: number;
  ticker: string;
  companyName: string;
  sector: string | null;
  weight: number;
  cumulativeWeight: number;
};

export type ConcentrationSourceMetadata = {
  name: string;
  sourceType: string;
  publisher: string;
  url: string | null;
  citationLabel: string;
  accessType: string;
  licenseNote: string;
  reliabilityTier: string;
  limitationNote: string;
  sourceLimitationNote: string;
  snapshotDate: string;
  importDate: string;
  isSynthetic: boolean;
  isProxyData: boolean;
  isOfficialIndexData: boolean;
};

export type ConcentrationMetrics = {
  holdingCount: number;
  totalWeight: number;
  top5Weight: number;
  top10Weight: number;
  hhi: number;
  effectiveNumberOfStocks: number | null;
};

export type SectorConcentration = {
  sector: string;
  weight: number;
};

export type ConcentrationDashboardData = {
  status: "synthetic_demo" | "database_snapshot" | "invalid_snapshot";
  statusLabel:
    | "Synthetic demo data"
    | "Database proxy snapshot"
    | "Snapshot needs review";
  indexName: string;
  indexCode: string;
  source: ConcentrationSourceMetadata;
  holdings: ConcentrationHolding[];
  sectors: SectorConcentration[];
  metrics: ConcentrationMetrics;
  validation: ReturnType<typeof validateHoldingWeights>;
  provenanceWarnings: string[];
  calculationErrors: string[];
  canCalculateMetrics: boolean;
  canDisplayMetrics: boolean;
  warning: string | null;
  isSynthetic: boolean;
};

type RawHolding = {
  ticker: string;
  companyName: string;
  sector: string | null;
  weight: number;
};

function formatDateOrNull(date: Date | string | null | undefined) {
  if (!date) {
    return null;
  }

  const parsedDate = date instanceof Date ? date : new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return null;
  }

  return parsedDate.toISOString().slice(0, 10);
}

function decimalToNumber(value: unknown) {
  if (value === null || value === undefined) {
    return Number.NaN;
  }

  if (typeof value === "number") {
    return value;
  }

  if (typeof value === "string") {
    if (value.trim().length === 0) {
      return Number.NaN;
    }

    return Number(value);
  }

  if (
    value &&
    typeof value === "object" &&
    "toString" in value &&
    typeof value.toString === "function"
  ) {
    return Number(value.toString());
  }

  return Number(value);
}

function withCumulativeWeights(holdings: RawHolding[]): ConcentrationHolding[] {
  let cumulativeWeight = 0;

  return sortHoldingsByWeight(holdings).map((holding, index) => {
    const safeWeight = Number.isFinite(holding.weight) ? holding.weight : 0;
    cumulativeWeight += safeWeight;

    return {
      ...holding,
      rank: index + 1,
      cumulativeWeight,
    };
  });
}

function calculateSectorWeights(holdings: ConcentrationHolding[]) {
  const sectorMap = new Map<string, number>();

  for (const holding of holdings) {
    if (!holding.sector) {
      continue;
    }

    sectorMap.set(
      holding.sector,
      (sectorMap.get(holding.sector) ?? 0) + holding.weight,
    );
  }

  return [...sectorMap.entries()]
    .map(([sector, weight]) => ({ sector, weight }))
    .sort((a, b) => b.weight - a.weight);
}

function calculateMetrics(holdings: ConcentrationHolding[]): ConcentrationMetrics {
  const hhi = calculateHHI(holdings);

  return {
    holdingCount: holdings.length,
    totalWeight: holdings.reduce((sum, holding) => sum + holding.weight, 0),
    top5Weight: calculateTop5Weight(holdings),
    top10Weight: calculateTop10Weight(holdings),
    hhi,
    effectiveNumberOfStocks: calculateEffectiveNumberOfStocks(hhi),
  };
}

function buildUnavailableMetrics(
  holdings: ConcentrationHolding[],
): ConcentrationMetrics {
  return {
    holdingCount: holdings.length,
    totalWeight: holdings.reduce((sum, holding) => {
      if (!Number.isFinite(holding.weight)) {
        return sum;
      }

      return sum + holding.weight;
    }, 0),
    top5Weight: 0,
    top10Weight: 0,
    hhi: 0,
    effectiveNumberOfStocks: null,
  };
}

function validateDashboardProvenance(source: ConcentrationSourceMetadata) {
  const provenance = validateRequiredProvenance({
    source: source.name,
    sourceUrlOrCitationLabel: source.url ?? source.citationLabel,
    snapshotDate: source.snapshotDate,
    importDate: source.importDate,
    limitationNote: source.limitationNote,
  });

  const warnings = [...provenance.errors];

  if (!source.sourceType.trim()) {
    warnings.push("Missing required provenance field: sourceType");
  }

  if (!source.licenseNote.trim()) {
    warnings.push("Missing required provenance field: licenseNote");
  }

  if (!source.sourceLimitationNote.trim()) {
    warnings.push("Missing required provenance field: sourceLimitationNote");
  }

  if (source.isProxyData) {
    const combinedLimitations =
      `${source.limitationNote} ${source.sourceLimitationNote} ${source.licenseNote}`.toLowerCase();
    const requiredProxyTerms = [
      "proxy",
      "not official",
      "sampling",
      "cash",
      "derivatives",
      "timing",
      "corporate actions",
      "fund operations",
      "disclosure lag",
    ];
    const missingTerms = requiredProxyTerms.filter(
      (term) => !combinedLimitations.includes(term),
    );

    if (missingTerms.length > 0) {
      warnings.push(
        `${ETF_PROXY_SNAPSHOT_LABEL} Proxy caveat must mention sampling, cash, derivatives, timing, corporate actions, fund operations, and disclosure lag.`,
      );
    }
  }

  if (source.isProxyData && source.isOfficialIndexData) {
    warnings.push(
      "Snapshot cannot be both an ETF proxy snapshot and official index data.",
    );
  }

  if (source.isOfficialIndexData) {
    const combinedLicense =
      `${source.licenseNote} ${source.sourceLimitationNote}`.toLowerCase();

    if (!combinedLicense.includes("licensed official")) {
      warnings.push(
        "Official-data flag requires explicit licensed official-data provenance before public interpretation.",
      );
    }
  }

  return warnings;
}

function displayValue(value: string | null | undefined, fallback: string) {
  return value && value.trim().length > 0 ? value : fallback;
}

const syntheticTickers = [
  "A",
  "B",
  "C",
  "D",
  "E",
  "F",
  "G",
  "H",
  "I",
  "J",
  "K",
  "L",
  "M",
  "N",
  "O",
  "P",
  "Q",
  "R",
  "S",
  "T",
  "U",
  "V",
  "W",
  "X",
  "Y",
  "Z",
  "AA",
  "AB",
  "AC",
  "AD",
  "AE",
  "AF",
  "AG",
  "AH",
  "AI",
  "AJ",
  "AK",
  "AL",
  "AM",
  "AN",
];

const syntheticWeights = [
  0.12,
  0.105,
  0.09,
  0.075,
  0.06,
  0.045,
  0.04,
  0.035,
  0.03,
  0.025,
  0.015,
  0.015,
  0.015,
  0.015,
  0.015,
  0.012,
  0.012,
  0.012,
  0.012,
  0.012,
  0.012,
  0.012,
  0.012,
  0.012,
  0.012,
  0.012,
  0.012,
  0.012,
  0.012,
  0.012,
  0.012,
  0.012,
  0.012,
  0.012,
  0.012,
  0.012,
  0.012,
  0.012,
  0.012,
  0.012,
];

function buildDashboardData({
  status,
  indexName,
  indexCode,
  source,
  holdings,
  warning,
  provenanceWarnings = [],
}: {
  status: ConcentrationDashboardData["status"];
  indexName: string;
  indexCode: string;
  source: ConcentrationSourceMetadata;
  holdings: RawHolding[];
  warning: string | null;
  provenanceWarnings?: string[];
}): ConcentrationDashboardData {
  const rankedHoldings = withCumulativeWeights(holdings);
  const validation = validateHoldingWeights(rankedHoldings);
  const allProvenanceWarnings = [
    ...validateDashboardProvenance(source),
    ...provenanceWarnings,
  ];
  let metrics = buildUnavailableMetrics(rankedHoldings);
  const calculationErrors = [...validation.errors];
  let canCalculateMetrics = validation.ok;

  if (canCalculateMetrics) {
    try {
      metrics = calculateMetrics(rankedHoldings);
    } catch (error) {
      canCalculateMetrics = false;
      calculationErrors.push(
        error instanceof Error
          ? error.message
          : "Concentration metrics could not be calculated.",
      );
    }
  }

  const finalStatus =
    status === "database_snapshot" &&
    (allProvenanceWarnings.length > 0 || !canCalculateMetrics)
      ? "invalid_snapshot"
      : status;

  return {
    status: finalStatus,
      statusLabel:
      finalStatus === "synthetic_demo"
        ? "Synthetic demo data"
        : finalStatus === "invalid_snapshot"
          ? "Snapshot needs review"
          : "Database proxy snapshot",
    indexName,
    indexCode,
    source,
    holdings: rankedHoldings,
    sectors: calculateSectorWeights(rankedHoldings),
    metrics,
    validation,
    provenanceWarnings: allProvenanceWarnings,
    calculationErrors,
    canCalculateMetrics,
    canDisplayMetrics: canCalculateMetrics && allProvenanceWarnings.length === 0,
    warning,
    isSynthetic: source.isSynthetic,
  };
}

export function getSyntheticConcentrationDataset(warning?: string) {
  const holdings = syntheticTickers.map((suffix, index) => ({
    ticker: `DEMO_${suffix}`,
    companyName: `Synthetic Holding ${suffix}`,
    sector: `Synthetic Sector ${(index % 5) + 1}`,
    weight: syntheticWeights[index] ?? 0,
  }));

  return buildDashboardData({
    status: "synthetic_demo",
    indexName: "Synthetic Demo Index",
    indexCode: "DEMO",
    source: {
      name: "Synthetic Demo Dataset",
      sourceType: "demo",
      publisher: "Index Intelligence Lab",
      url: null,
      citationLabel: "SYNTHETIC_DEMO_CONCENTRATION",
      accessType: "code_fixture",
      licenseNote: "Code-level synthetic fixture. No external data license.",
      reliabilityTier: "synthetic_demo_only",
      limitationNote:
        "Synthetic data for interface and formula testing only. Not real index holdings.",
      sourceLimitationNote:
        "Synthetic data for interface and formula testing only. Not real index holdings.",
      snapshotDate: "2026-06-13",
      importDate: "2026-06-13",
      isSynthetic: true,
      isProxyData: false,
      isOfficialIndexData: false,
    },
    holdings,
    warning:
      warning ??
      "No active database proxy snapshots with holdings were found. Showing synthetic demo data.",
  });
}

export async function getConcentrationDashboardData(
  client: ConcentrationPrismaClient = getPrismaClient(),
): Promise<ConcentrationDashboardData> {
  let snapshot;

  try {
    snapshot = await client.holdingSnapshot.findFirst({
      where: {
        status: "active",
        isProxyData: true,
        isOfficialIndexData: false,
        holdings: {
          some: {},
        },
      },
      orderBy: [
        { snapshotDate: "desc" },
        { importDate: "desc" },
        { createdAt: "desc" },
      ],
      include: {
        index: {
          select: {
            code: true,
            name: true,
            family: true,
          },
        },
        source: {
          select: {
            name: true,
            sourceType: true,
            publisher: true,
            url: true,
            citationLabel: true,
            accessType: true,
            licenseNote: true,
            reliabilityTier: true,
            limitationNote: true,
          },
        },
        holdings: {
          include: {
            security: {
              select: {
                ticker: true,
                companyName: true,
                sector: true,
              },
            },
          },
        },
      },
    });

  } catch (error) {
    const message =
      error instanceof Error ? error.message : "unknown database error";

    return getSyntheticConcentrationDataset(
      `Concentration database unavailable: ${message}. Showing synthetic demo data.`,
    );
  }

  if (!snapshot) {
    return getSyntheticConcentrationDataset();
  }

  const snapshotDate = formatDateOrNull(snapshot.snapshotDate);
  const importDate = formatDateOrNull(snapshot.importDate);
  const provenanceWarnings = [];

  if (!snapshotDate) {
    provenanceWarnings.push("Invalid or missing snapshot date.");
  }

  if (!importDate) {
    provenanceWarnings.push("Invalid or missing import date.");
  }

  const holdings = snapshot.holdings.map((holding) => ({
    ticker: displayValue(holding.ticker, holding.security.ticker),
    companyName: displayValue(holding.companyName, holding.security.companyName),
    sector: holding.sector ?? holding.security.sector,
    weight: decimalToNumber(holding.weight),
  }));

  return buildDashboardData({
    status: "database_snapshot",
    indexName: snapshot.index.name,
    indexCode: snapshot.index.code,
    source: {
      name: displayValue(snapshot.source.name, "Unnamed source"),
      sourceType: displayValue(snapshot.source.sourceType, ""),
      publisher: displayValue(snapshot.source.publisher, "Not provided"),
      url: snapshot.source.url,
      citationLabel: displayValue(snapshot.source.citationLabel, ""),
      accessType: displayValue(snapshot.source.accessType, "Not provided"),
      licenseNote: displayValue(snapshot.source.licenseNote, ""),
      reliabilityTier: displayValue(
        snapshot.source.reliabilityTier,
        "Not provided",
      ),
      limitationNote: displayValue(snapshot.limitationNote, ""),
      sourceLimitationNote: displayValue(snapshot.source.limitationNote, ""),
      snapshotDate: snapshotDate ?? "",
      importDate: importDate ?? "",
      isSynthetic: false,
      isProxyData: snapshot.isProxyData,
      isOfficialIndexData: snapshot.isOfficialIndexData,
    },
    holdings,
    warning:
      provenanceWarnings.length > 0
        ? "Database snapshot metadata needs review before public interpretation."
        : null,
    provenanceWarnings,
  });
}
