import { getPrismaClient } from "@/lib/db";
import { validateHoldingWeights } from "@/lib/concentration";
import {
  classifySnapshotFreshness,
  classifyWeightQuality,
  type SnapshotFreshness,
  type WeightQuality,
} from "@/lib/snapshot-quality";
import type { PrismaClient } from "@/generated/prisma/client";

export type PassiveFlowPrismaClient = Pick<
  PrismaClient,
  "index" | "holdingSnapshot"
>;

export type PassiveFlowIndexOption = {
  code: string;
  name: string;
  family: string;
};

export type PassiveFlowSnapshotContext = {
  id: string;
  label: string;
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
  limitationNote: string;
  sourceLimitationNote: string;
  totalWeight: number | null;
  computedTotalWeight: number | null;
  holdingCount: number;
  isProxyData: boolean;
  isOfficialIndexData: boolean;
  freshness: SnapshotFreshness;
  weightQuality: WeightQuality;
  computedWeightQuality: WeightQuality;
  qualityWarnings: string[];
};

export type PassiveFlowPageData = {
  indexes: PassiveFlowIndexOption[];
  snapshotContexts: PassiveFlowSnapshotContext[];
  defaultStatusLabel: "Manual scenario assumptions";
  warning: string | null;
};

export type PassiveFlowDataStatus =
  | {
      statusLabel: "Manual scenario assumptions";
      selectedSnapshot: null;
    }
  | {
      statusLabel: "Database proxy snapshot context";
      selectedSnapshot: PassiveFlowSnapshotContext;
    };

function formatDate(date: Date | string) {
  const parsed = date instanceof Date ? date : new Date(date);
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
    const parsed = Number(value.toString());
    return Number.isFinite(parsed) ? parsed : null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function derivePassiveFlowDataStatus(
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

export async function getPassiveFlowPageData(
  client: PassiveFlowPrismaClient = getPrismaClient(),
  now = new Date(),
): Promise<PassiveFlowPageData> {
  try {
    const [indexes, snapshots] = await Promise.all([
      client.index.findMany({
        orderBy: { code: "asc" },
        select: { code: true, name: true, family: true },
      }),
      client.holdingSnapshot.findMany({
        where: {
          status: "active",
          isProxyData: true,
          isOfficialIndexData: false,
        },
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
      }),
    ]);

    return {
      indexes,
      snapshotContexts: snapshots.map((snapshot) => {
        const proxyTicker = snapshot.proxyInstrumentTicker ?? "Manual proxy";
        const snapshotDate = formatDate(snapshot.snapshotDate);
        const totalWeight = decimalToNumber(snapshot.totalWeight);
        const holdingWeights = snapshot.holdings.map((holding) => ({
          ticker: holding.ticker,
          weight: decimalToNumber(holding.weight),
        }));
        const holdingValidation = validateHoldingWeights(holdingWeights);
        const computedTotalWeight =
          snapshot._count.holdings > 0 ? holdingValidation.totalWeight : null;
        const freshness = classifySnapshotFreshness(snapshotDate, now);
        const weightQuality = classifyWeightQuality(totalWeight);
        const computedWeightQuality = classifyWeightQuality(computedTotalWeight);
        const qualityWarnings = [
          freshness.status === "stale"
            ? "Proxy snapshot context is stale under the V1 freshness policy."
            : null,
          freshness.status === "missing"
            ? "Proxy snapshot context has a missing, invalid, or future snapshot date."
            : null,
          computedWeightQuality.status === "invalid"
            ? "Imported holding rows sum outside the accepted 95 to 105 range."
            : null,
          holdingValidation.ok ? null : "Imported holding weights need review.",
          snapshot.source.name.trim() ? null : "Source name is missing.",
          snapshot.source.sourceType.trim() ? null : "Source type is missing.",
          snapshot.source.url || snapshot.source.citationLabel
            ? null
            : "Source URL or citation label is missing.",
          snapshot.limitationNote.trim() ? null : "Snapshot limitation note is missing.",
          snapshot.source.limitationNote.trim()
            ? null
            : "Source limitation note is missing.",
        ].filter((warning): warning is string => Boolean(warning));

        return {
          id: snapshot.id,
          label: `${snapshot.index.code} - ${proxyTicker}`,
          indexCode: snapshot.index.code,
          indexName: snapshot.index.name,
          proxyInstrumentTicker: snapshot.proxyInstrumentTicker,
          proxyInstrumentName: snapshot.proxyInstrumentName,
          sourceName: snapshot.source.name,
          sourceType: snapshot.source.sourceType,
          sourceUrl: snapshot.source.url,
          citationLabel: snapshot.source.citationLabel,
          snapshotDate,
          importDate: formatDate(snapshot.importDate),
          limitationNote: snapshot.limitationNote,
          sourceLimitationNote: snapshot.source.limitationNote,
          totalWeight,
          computedTotalWeight,
          holdingCount: snapshot._count.holdings,
          isProxyData: snapshot.isProxyData,
          isOfficialIndexData: snapshot.isOfficialIndexData,
          freshness,
          weightQuality,
          computedWeightQuality,
          qualityWarnings,
        };
      }),
      defaultStatusLabel: "Manual scenario assumptions",
      warning: null,
    };
  } catch {
    return {
      indexes: [],
      snapshotContexts: [],
      defaultStatusLabel: "Manual scenario assumptions",
      warning:
        "Passive flow context database unavailable. Manual assumptions can still be entered.",
    };
  }
}
