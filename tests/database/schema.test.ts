import { afterAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/db";
import {
  normalizeTicker,
  validateNoBannedFinanceLanguage,
  validateRequiredProvenance,
  validateSnapshotWeightTotal,
} from "@/lib/db-validation";

describe("Phase 2 schema and provenance constraints", () => {
  afterAll(async () => {
    await prisma.marketDataSnapshot.deleteMany({
      where: { snapshotKey: { startsWith: "phase-2-test-" } },
    });
    await prisma.holdingSnapshot.deleteMany({
      where: { snapshotKey: { startsWith: "phase-2-test-" } },
    });
    await prisma.researchPost.deleteMany({
      where: { slug: { startsWith: "phase-2-test-" } },
    });
    await prisma.$disconnect();
  });

  it("requires HoldingSnapshot source, dates, and limitation metadata", async () => {
    await expect(
      prisma.holdingSnapshot.create({
        data: {
          limitationNote: "Incomplete snapshot should be rejected.",
        } as never,
      }),
    ).rejects.toThrow();
  });

  it("keeps DataSource license and limitation notes available", async () => {
    const source = await prisma.dataSource.findFirstOrThrow({
      where: { citationLabel: "SEC_EDGAR_API" },
    });

    expect(source.licenseNote.length).toBeGreaterThan(0);
    expect(source.limitationNote.length).toBeGreaterThan(0);
  });

  it("defaults ETF-style HoldingSnapshot records to proxy data, not official index data", async () => {
    const index = await prisma.index.findUniqueOrThrow({
      where: { code: "SP500" },
    });
    const source = await prisma.dataSource.findUniqueOrThrow({
      where: { citationLabel: "ETF_HOLDINGS_PROXY_SNAPSHOTS" },
    });

    const snapshot = await prisma.holdingSnapshot.create({
      data: {
        snapshotKey: "phase-2-test-sp500-etf-proxy-2026-01-01",
        indexId: index.id,
        sourceId: source.id,
        proxyInstrumentTicker: "TEST",
        proxyInstrumentName: "Test ETF Proxy Snapshot",
        snapshotDate: new Date("2026-01-01T00:00:00.000Z"),
        importDate: new Date("2026-01-02T00:00:00.000Z"),
        status: "test_proxy_snapshot",
        limitationNote:
          "Test proxy snapshot only. This is not official licensed index constituent or weight data.",
      },
    });

    expect(snapshot.isProxyData).toBe(true);
    expect(snapshot.isOfficialIndexData).toBe(false);
  });

  it("prevents duplicate HoldingSnapshot snapshot keys", async () => {
    const index = await prisma.index.findUniqueOrThrow({
      where: { code: "SP500" },
    });
    const source = await prisma.dataSource.findUniqueOrThrow({
      where: { citationLabel: "ETF_HOLDINGS_PROXY_SNAPSHOTS" },
    });
    const snapshotData = {
      snapshotKey: "phase-2-test-duplicate-holding-snapshot",
      indexId: index.id,
      sourceId: source.id,
      proxyInstrumentTicker: "TESTDUP",
      proxyInstrumentName: "Test Duplicate ETF Proxy Snapshot",
      snapshotDate: new Date("2026-02-01T00:00:00.000Z"),
      importDate: new Date("2026-02-02T00:00:00.000Z"),
      status: "test_proxy_snapshot",
      limitationNote:
        "Test proxy snapshot only. This is not official licensed index constituent or weight data.",
    };

    await prisma.holdingSnapshot.create({ data: snapshotData });

    await expect(
      prisma.holdingSnapshot.create({
        data: {
          ...snapshotData,
          proxyInstrumentTicker: "TESTDUP2",
        },
      }),
    ).rejects.toThrow();
  });

  it("prevents duplicate MarketDataSnapshot snapshot keys", async () => {
    const index = await prisma.index.findUniqueOrThrow({
      where: { code: "SP500" },
    });
    const source = await prisma.dataSource.findUniqueOrThrow({
      where: { citationLabel: "SEC_EDGAR_API" },
    });
    const snapshotData = {
      snapshotKey: "phase-2-test-duplicate-market-data-snapshot",
      indexId: index.id,
      sourceId: source.id,
      snapshotDate: new Date("2026-03-01T00:00:00.000Z"),
      importDate: new Date("2026-03-02T00:00:00.000Z"),
      limitationNote:
        "Test market data snapshot only. Not a live or official index dataset.",
    };

    await prisma.marketDataSnapshot.create({ data: snapshotData });

    await expect(
      prisma.marketDataSnapshot.create({
        data: {
          ...snapshotData,
          snapshotDate: new Date("2026-03-03T00:00:00.000Z"),
        },
      }),
    ).rejects.toThrow();
  });

  it("supports draft ResearchPost records", async () => {
    const post = await prisma.researchPost.create({
      data: {
        slug: "phase-2-test-draft-post",
        title: "Phase 2 Test Draft",
        summary: "Draft research shell for database schema verification.",
        status: "draft",
        tagsJson: JSON.stringify(["database", "test"]),
      },
    });

    expect(post.status).toBe("draft");
    expect(post.publishedAt).toBeNull();
  });

  it("prevents duplicate seeded index codes", async () => {
    await expect(
      prisma.index.create({
        data: {
          code: "SP500",
          name: "Duplicate S&P 500",
          family: "S&P Dow Jones Indices",
          description: "Duplicate record that should not be allowed.",
          weightingMethod: "float-adjusted market capitalization",
          selectionMechanism: "methodology and committee review",
          mainRisk: "duplicate dangerous seed record",
        },
      }),
    ).rejects.toThrow();
  });
});

describe("Phase 2 validation utilities", () => {
  it("normalizes tickers by trimming and uppercasing", () => {
    expect(normalizeTicker("  qqq ")).toBe("QQQ");
    expect(normalizeTicker(" brk.b ")).toBe("BRK.B");
  });

  it("accepts snapshot weight totals from 95 to 105 percent", () => {
    expect(validateSnapshotWeightTotal(95).ok).toBe(true);
    expect(validateSnapshotWeightTotal(100).ok).toBe(true);
    expect(validateSnapshotWeightTotal(105).ok).toBe(true);
  });

  it("rejects snapshot weight totals outside the accepted range", () => {
    expect(validateSnapshotWeightTotal(94.9).ok).toBe(false);
    expect(validateSnapshotWeightTotal(105.1).ok).toBe(false);
  });

  it("rejects provenance with missing source, date, or limitation fields", () => {
    expect(
      validateRequiredProvenance({
        source: "Demo Source",
        sourceUrlOrCitationLabel: "DEMO_SOURCE",
        snapshotDate: "2026-01-01",
        importDate: "2026-01-02",
        limitationNote: "Educational sample.",
      }).ok,
    ).toBe(true);

    expect(
      validateRequiredProvenance({
        source: "Demo Source",
        snapshotDate: "2026-01-01",
        importDate: "2026-01-02",
        limitationNote: "Educational sample.",
      }).ok,
    ).toBe(false);
  });

  it("rejects banned recommendation and price-prediction language", () => {
    expect(
      validateNoBannedFinanceLanguage(
        "This model is educational scenario analysis only.",
      ).ok,
    ).toBe(true);

    expect(validateNoBannedFinanceLanguage("Price target is 100.").ok).toBe(
      false,
    );
    expect(validateNoBannedFinanceLanguage("This is a buy signal.").ok).toBe(
      false,
    );
    expect(validateNoBannedFinanceLanguage("It will rise next week.").ok).toBe(
      false,
    );
    expect(validateNoBannedFinanceLanguage("This is a trade setup.").ok).toBe(
      false,
    );
    expect(validateNoBannedFinanceLanguage("This is the winner.").ok).toBe(
      false,
    );
    expect(validateNoBannedFinanceLanguage("The stock will go up.").ok).toBe(
      false,
    );
    expect(validateNoBannedFinanceLanguage("It will enter the index.").ok).toBe(
      false,
    );
    expect(validateNoBannedFinanceLanguage("This is guaranteed inclusion.").ok).toBe(
      false,
    );
    expect(validateNoBannedFinanceLanguage("Exact passive demand is known.").ok).toBe(
      false,
    );
  });
});
