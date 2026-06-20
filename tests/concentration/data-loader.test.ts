import { describe, expect, it, vi } from "vitest";
import {
  getConcentrationDashboardData,
  getSyntheticConcentrationDataset,
  type ConcentrationPrismaClient,
} from "@/lib/concentration-data";

const decimal = (value: number) => ({
  toString: () => String(value),
});

const databaseSnapshot = (overrides = {}) => ({
  id: "snapshot-1",
  snapshotKey: "test-snapshot",
  snapshotDate: new Date("2026-05-01T00:00:00.000Z"),
  importDate: new Date("2026-05-02T00:00:00.000Z"),
  status: "test_proxy_snapshot",
  isProxyData: true,
  isOfficialIndexData: false,
  limitationNote:
    "Test proxy snapshot. Not official licensed index constituent or weight data. Proxy holdings may differ because of sampling, cash, derivatives, timing, corporate actions, fund operations, and disclosure lag.",
  proxyInstrumentTicker: "DEMO_PROXY",
  proxyInstrumentName: "Demo Proxy",
  index: {
    code: "SP500",
    name: "S&P 500",
    family: "S&P Dow Jones Indices",
  },
  source: {
    name: "Test Holding Source",
    sourceType: "etf_holdings_proxy",
    citationLabel: "TEST_HOLDING_SOURCE",
    url: "https://example.test/source",
    publisher: "Test Publisher",
    licenseNote: "Test license note.",
    reliabilityTier: "proxy_only",
    accessType: "test_access",
    limitationNote:
      "Source-level limitation note for proxy holdings: not official index data and subject to sampling, cash, derivatives, timing, corporate actions, fund operations, and disclosure lag.",
  },
  holdings: [
    {
      id: "holding-1",
      ticker: "DEMO_DB_A",
      companyName: "Synthetic Holding DB A",
      sector: "Synthetic Sector 1",
      weight: decimal(0.6),
      rank: 1,
      security: {
        ticker: "DEMO_DB_A",
        companyName: "Synthetic Holding DB A",
        sector: "Synthetic Sector 1",
      },
    },
    {
      id: "holding-2",
      ticker: "DEMO_DB_B",
      companyName: "Synthetic Holding DB B",
      sector: "Synthetic Sector 2",
      weight: decimal(0.4),
      rank: 2,
      security: {
        ticker: "DEMO_DB_B",
        companyName: "Synthetic Holding DB B",
        sector: "Synthetic Sector 2",
      },
    },
  ],
  ...overrides,
});

describe("concentration data loader", () => {
  it("returns synthetic fallback when no holding snapshots exist", async () => {
    const client = {
      holdingSnapshot: {
        findFirst: vi.fn().mockResolvedValue(null),
      },
    } as unknown as ConcentrationPrismaClient;

    const data = await getConcentrationDashboardData(client);

    expect(data.status).toBe("synthetic_demo");
    expect(data.statusLabel).toBe("Synthetic demo data");
    expect(data.source.name).toBe("Synthetic Demo Dataset");
    expect(data.source.sourceType).toBe("demo");
    expect(data.source.citationLabel).toBe("SYNTHETIC_DEMO_CONCENTRATION");
    expect(data.source.limitationNote).toBe(
      "Synthetic data for interface and formula testing only. Not real index holdings.",
    );
    expect(data.source.snapshotDate).toBe("2026-06-13");
    expect(data.source.importDate).toBe("2026-06-13");
    expect(data.warning).toMatch(/synthetic/i);
  });

  it("keeps synthetic fallback visibly synthetic and avoids real-company demo names", () => {
    const data = getSyntheticConcentrationDataset();

    expect(data.isSynthetic).toBe(true);
    expect(data.holdings.length).toBeGreaterThanOrEqual(20);
    expect(data.holdings.every((holding) => holding.ticker.startsWith("DEMO_"))).toBe(true);
    expect(
      data.holdings.every((holding) =>
        holding.companyName.startsWith("Synthetic Holding "),
      ),
    ).toBe(true);
    expect(data.metrics.totalWeight).toBeCloseTo(1);
  });

  it("queries and returns an active database proxy snapshot when sourced holdings exist", async () => {
    const findFirst = vi.fn().mockResolvedValue(databaseSnapshot({ status: "active" }));
    const client = {
      holdingSnapshot: {
        findFirst,
      },
    } as unknown as ConcentrationPrismaClient;

    const data = await getConcentrationDashboardData(client);

    expect(data.status).toBe("database_snapshot");
    expect(data.statusLabel).toBe("Database proxy snapshot");
    expect(data.source.name).toBe("Test Holding Source");
    expect(data.source.isProxyData).toBe(true);
    expect(data.source.isOfficialIndexData).toBe(false);
    expect(data.holdings).toHaveLength(2);
    expect(data.metrics.top5Weight).toBeCloseTo(1);
    expect(findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          status: "active",
          isProxyData: true,
          isOfficialIndexData: false,
          holdings: { some: {} },
        }),
      }),
    );
  });

  it("marks invalid database snapshot weights for review without synthetic fallback", async () => {
    const client = {
      holdingSnapshot: {
        findFirst: vi.fn().mockResolvedValue(
          databaseSnapshot({
            holdings: [
              {
                id: "holding-1",
                ticker: "DEMO_DB_A",
                companyName: "Synthetic Holding DB A",
                sector: "Synthetic Sector 1",
                weight: decimal(-0.1),
                rank: 1,
                security: {
                  ticker: "DEMO_DB_A",
                  companyName: "Synthetic Holding DB A",
                  sector: "Synthetic Sector 1",
                },
              },
            ],
          }),
        ),
      },
    } as unknown as ConcentrationPrismaClient;

    const data = await getConcentrationDashboardData(client);

    expect(data.status).toBe("invalid_snapshot");
    expect(data.statusLabel).toBe("Snapshot needs review");
    expect(data.isSynthetic).toBe(false);
    expect(data.canCalculateMetrics).toBe(false);
    expect(data.calculationErrors.join(" ")).toMatch(/negative/i);
  });

  it("marks missing database weights for review without treating them as zero", async () => {
    const client = {
      holdingSnapshot: {
        findFirst: vi.fn().mockResolvedValue(
          databaseSnapshot({
            holdings: [
              {
                id: "holding-1",
                ticker: "DEMO_DB_A",
                companyName: "Synthetic Holding DB A",
                sector: "Synthetic Sector 1",
                weight: null,
                rank: 1,
                security: {
                  ticker: "DEMO_DB_A",
                  companyName: "Synthetic Holding DB A",
                  sector: "Synthetic Sector 1",
                },
              },
            ],
          }),
        ),
      },
    } as unknown as ConcentrationPrismaClient;

    const data = await getConcentrationDashboardData(client);

    expect(data.status).toBe("invalid_snapshot");
    expect(data.isSynthetic).toBe(false);
    expect(data.canCalculateMetrics).toBe(false);
    expect(data.canDisplayMetrics).toBe(false);
    expect(data.calculationErrors.join(" ")).toMatch(/finite/i);
  });

  it("marks incomplete provenance for review without synthetic fallback", async () => {
    const client = {
      holdingSnapshot: {
        findFirst: vi.fn().mockResolvedValue(
          databaseSnapshot({
            snapshotDate: "not-a-date",
            importDate: "not-a-date",
            limitationNote: "",
            source: {
              name: "Test Holding Source",
              sourceType: "",
              citationLabel: "",
              url: null,
              publisher: "Test Publisher",
              licenseNote: "",
              reliabilityTier: "proxy_only",
              accessType: "test_access",
              limitationNote: "",
            },
          }),
        ),
      },
    } as unknown as ConcentrationPrismaClient;

    const data = await getConcentrationDashboardData(client);

    expect(data.status).toBe("invalid_snapshot");
    expect(data.statusLabel).toBe("Snapshot needs review");
    expect(data.isSynthetic).toBe(false);
    expect(data.canDisplayMetrics).toBe(false);
    expect(data.provenanceWarnings.join(" ")).toMatch(/snapshot date/i);
    expect(data.provenanceWarnings.join(" ")).toMatch(
      /sourceUrlOrCitationLabel/i,
    );
    expect(data.provenanceWarnings.join(" ")).toMatch(/limitationNote/i);
  });

  it("marks conflicting proxy and official-data flags for review", async () => {
    const client = {
      holdingSnapshot: {
        findFirst: vi.fn().mockResolvedValue(
          databaseSnapshot({
            isProxyData: true,
            isOfficialIndexData: true,
          }),
        ),
      },
    } as unknown as ConcentrationPrismaClient;

    const data = await getConcentrationDashboardData(client);

    expect(data.status).toBe("invalid_snapshot");
    expect(data.canDisplayMetrics).toBe(false);
    expect(data.provenanceWarnings.join(" ")).toMatch(/cannot be both/i);
  });

  it("falls back to synthetic data if database access fails", async () => {
    const client = {
      holdingSnapshot: {
        findFirst: vi.fn().mockRejectedValue(new Error("database unavailable")),
      },
    } as unknown as ConcentrationPrismaClient;

    const data = await getConcentrationDashboardData(client);

    expect(data.status).toBe("synthetic_demo");
    expect(data.warning).toMatch(/database unavailable/i);
  });
});
