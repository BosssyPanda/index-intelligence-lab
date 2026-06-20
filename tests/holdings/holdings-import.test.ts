import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/lib/db";
import {
  DEFAULT_HOLDINGS_LIMITATION_NOTE,
  buildImportPreview,
  importHoldingsSnapshot,
} from "@/lib/holdings-import";

const PROXY_PREFIX = "PH5_";
const SOURCE_PREFIX = "PHASE_5_TEST_";

function csvForImport(weights = [40, 35, 25]) {
  return `ticker,companyName,weightPercent,sector,industry,exchange,cik,isFinancial
DEMO_IMPORT_A,Demo Import Alpha,${weights[0]},Technology,Software,NASDAQ,0000000101,false
DEMO_IMPORT_B,Demo Import Beta,${weights[1]},Industrials,Machinery,NYSE,0000000102,false
DEMO_IMPORT_C,Demo Import Gamma,${weights[2]},Health Care,Services,NYSE,,`;
}

function metadata(overrides = {}) {
  return {
    indexCode: "SP500",
    proxyInstrumentTicker: `${PROXY_PREFIX}PROXY`,
    proxyInstrumentName: "Phase 5 Test Proxy",
    sourceName: "Phase 5 Test Source",
    sourceType: "etf_holdings_proxy",
    sourceUrl: "https://example.test/phase-5-holdings.csv",
    citationLabel: `${SOURCE_PREFIX}SOURCE`,
    snapshotDate: "2026-06-01",
    limitationNote: DEFAULT_HOLDINGS_LIMITATION_NOTE,
    makeActive: true,
    ...overrides,
  };
}

async function cleanupPhase5Rows() {
  await prisma.holdingSnapshot.deleteMany({
    where: {
      OR: [
        { proxyInstrumentTicker: { startsWith: PROXY_PREFIX } },
        { snapshotKey: { startsWith: "phase-5-test-" } },
      ],
    },
  });
  await prisma.adminAuditLog.deleteMany({
    where: {
      action: "holding_snapshot_import",
      detailJson: { contains: PROXY_PREFIX },
    },
  });
  await prisma.security.deleteMany({
    where: { ticker: { startsWith: "DEMO_IMPORT_" } },
  });
  await prisma.dataSource.deleteMany({
    where: { citationLabel: { startsWith: SOURCE_PREFIX } },
  });
}

describe("holdings snapshot import", () => {
  beforeEach(async () => {
    await cleanupPhase5Rows();
  });

  afterAll(async () => {
    await cleanupPhase5Rows();
    await prisma.$disconnect();
  });

  it("creates a proxy HoldingSnapshot, Holding rows, Security rows, and an audit log", async () => {
    const preview = buildImportPreview(csvForImport(), metadata());
    const result = await importHoldingsSnapshot(preview, metadata());

    expect(result.ok).toBe(true);
    expect(result.snapshotId).toEqual(expect.any(String));

    const snapshot = await prisma.holdingSnapshot.findUniqueOrThrow({
      where: { id: result.snapshotId },
      include: {
        holdings: { orderBy: { rank: "asc" } },
        source: true,
        index: true,
      },
    });
    const securities = await prisma.security.findMany({
      where: { ticker: { startsWith: "DEMO_IMPORT_" } },
      orderBy: { ticker: "asc" },
    });
    const auditLog = await prisma.adminAuditLog.findFirst({
      where: { action: "holding_snapshot_import", entityId: snapshot.id },
    });

    expect(snapshot.status).toBe("active");
    expect(snapshot.isProxyData).toBe(true);
    expect(snapshot.isOfficialIndexData).toBe(false);
    expect(snapshot.index.code).toBe("SP500");
    expect(snapshot.source.sourceType).toBe("etf_holdings_proxy");
    expect(snapshot.source.citationLabel).toBe(`${SOURCE_PREFIX}SOURCE`);
    expect(snapshot.source.limitationNote).toMatch(/sampling, cash/i);
    expect(snapshot.holdings).toHaveLength(3);
    expect(snapshot.holdings[0].ticker).toBe("DEMO_IMPORT_A");
    expect(snapshot.holdings[0].weight.toString()).toBe("0.4");
    expect(securities).toHaveLength(3);
    expect(securities[0].industry).toBe("Software");
    expect(auditLog?.detailJson).toContain("DEMO_IMPORT_A");
  });

  it("archives prior active snapshots for the same index and proxy without deleting them", async () => {
    const first = await importHoldingsSnapshot(
      buildImportPreview(csvForImport(), metadata()),
      metadata(),
    );
    const secondMetadata = metadata({
      snapshotDate: "2026-06-02",
      citationLabel: `${SOURCE_PREFIX}SOURCE_2`,
    });
    const second = await importHoldingsSnapshot(
      buildImportPreview(csvForImport([38, 37, 25]), secondMetadata),
      secondMetadata,
    );

    const snapshots = await prisma.holdingSnapshot.findMany({
      where: { proxyInstrumentTicker: `${PROXY_PREFIX}PROXY` },
      orderBy: { snapshotDate: "asc" },
      include: { holdings: true },
    });

    expect(first.ok).toBe(true);
    expect(second.ok).toBe(true);
    expect(snapshots).toHaveLength(2);
    expect(snapshots[0].status).toBe("archived");
    expect(snapshots[1].status).toBe("active");
    expect(snapshots[0].holdings).toHaveLength(3);
  });

  it("stores non-active imports as imported_review and leaves existing active snapshots unchanged", async () => {
    await importHoldingsSnapshot(buildImportPreview(csvForImport(), metadata()), metadata());
    const reviewMetadata = metadata({
      snapshotDate: "2026-06-03",
      citationLabel: `${SOURCE_PREFIX}REVIEW`,
      makeActive: false,
    });

    await importHoldingsSnapshot(
      buildImportPreview(csvForImport([39, 36, 25]), reviewMetadata),
      reviewMetadata,
    );

    const snapshots = await prisma.holdingSnapshot.findMany({
      where: { proxyInstrumentTicker: `${PROXY_PREFIX}PROXY` },
      orderBy: { snapshotDate: "asc" },
    });

    expect(snapshots.map((snapshot) => snapshot.status)).toEqual([
      "active",
      "imported_review",
    ]);
  });

  it("rejects citation-label reuse with conflicting source metadata", async () => {
    await importHoldingsSnapshot(buildImportPreview(csvForImport(), metadata()), metadata());
    const conflictingMetadata = metadata({
      snapshotDate: "2026-06-04",
      sourceName: "Conflicting Phase 5 Test Source",
      sourceUrl: "https://example.test/conflicting-source.csv",
    });

    await expect(
      importHoldingsSnapshot(
        buildImportPreview(csvForImport([39, 36, 25]), conflictingMetadata),
        conflictingMetadata,
      ),
    ).rejects.toThrow(/citationLabel PHASE_5_TEST_SOURCE already exists/i);

    const source = await prisma.dataSource.findUniqueOrThrow({
      where: { citationLabel: `${SOURCE_PREFIX}SOURCE` },
    });
    const snapshots = await prisma.holdingSnapshot.findMany({
      where: { proxyInstrumentTicker: `${PROXY_PREFIX}PROXY` },
    });

    expect(source.name).toBe("Phase 5 Test Source");
    expect(source.url).toBe("https://example.test/phase-5-holdings.csv");
    expect(snapshots).toHaveLength(1);
  });

  it("does not create partial database rows after a failed import", async () => {
    const badMetadata = metadata({
      citationLabel: `${SOURCE_PREFIX}BAD`,
      proxyInstrumentTicker: `${PROXY_PREFIX}BAD`,
    });
    const preview = buildImportPreview(csvForImport([50, 44, 0]), badMetadata);

    await expect(importHoldingsSnapshot(preview, badMetadata)).rejects.toThrow(
      /validation/i,
    );

    const [snapshots, holdings, auditLogs, sources] = await Promise.all([
      prisma.holdingSnapshot.count({
        where: { proxyInstrumentTicker: `${PROXY_PREFIX}BAD` },
      }),
      prisma.holding.count({
        where: { ticker: { startsWith: "DEMO_IMPORT_" } },
      }),
      prisma.adminAuditLog.count({
        where: { action: "holding_snapshot_import" },
      }),
      prisma.dataSource.count({
        where: { citationLabel: `${SOURCE_PREFIX}BAD` },
      }),
    ]);

    expect(snapshots).toBe(0);
    expect(holdings).toBe(0);
    expect(auditLogs).toBe(0);
    expect(sources).toBe(0);
  });
});
