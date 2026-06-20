import { describe, expect, it, vi } from "vitest";
import {
  derivePassiveFlowDataStatus,
  getPassiveFlowPageData,
  type PassiveFlowPrismaClient,
} from "@/lib/passive-flow-data";

const decimal = (value: number) => ({
  toString: () => String(value),
});

function snapshot(overrides = {}) {
  return {
    id: "snapshot-1",
    snapshotKey: "snapshot-1-key",
    proxyInstrumentTicker: "DEMO_PROXY",
    proxyInstrumentName: "Demo Proxy Snapshot",
    snapshotDate: new Date("2026-06-01T00:00:00.000Z"),
    importDate: new Date("2026-06-02T00:00:00.000Z"),
    totalWeight: decimal(1),
    status: "active",
    isProxyData: true,
    isOfficialIndexData: false,
    limitationNote:
      "Proxy snapshot context for educational market-structure analysis. Not official licensed index constituent data.",
    index: {
      code: "SP500",
      name: "S&P 500",
      family: "S&P Dow Jones Indices",
    },
    source: {
      name: "Demo Proxy Source",
      sourceType: "etf_holdings_proxy",
      url: "https://example.test/proxy.csv",
      citationLabel: "DEMO_PROXY_SOURCE",
      limitationNote:
        "ETF holdings proxy snapshot. This is not official licensed index constituent or weight data.",
    },
    _count: { holdings: 3 },
    holdings: [
      { ticker: "AAA", weight: decimal(0.5) },
      { ticker: "BBB", weight: decimal(0.3) },
      { ticker: "CCC", weight: decimal(0.2) },
    ],
    ...overrides,
  };
}

describe("passive flow data loader", () => {
  it("loads indexes and returns manual assumption status when no snapshots exist", async () => {
    const client = {
      index: {
        findMany: vi.fn().mockResolvedValue([
          { code: "SP500", name: "S&P 500", family: "S&P Dow Jones Indices" },
        ]),
      },
      holdingSnapshot: {
        findMany: vi.fn().mockResolvedValue([]),
      },
    } as unknown as PassiveFlowPrismaClient;

    const data = await getPassiveFlowPageData(
      client,
      new Date("2026-06-10T12:00:00.000Z"),
    );

    expect(data.indexes).toHaveLength(1);
    expect(data.snapshotContexts).toEqual([]);
    expect(data.defaultStatusLabel).toBe("Manual scenario assumptions");
  });

  it("loads active proxy snapshot context with source, date, and limitation metadata", async () => {
    const client = {
      index: {
        findMany: vi.fn().mockResolvedValue([
          { code: "SP500", name: "S&P 500", family: "S&P Dow Jones Indices" },
        ]),
      },
      holdingSnapshot: {
        findMany: vi.fn().mockResolvedValue([snapshot()]),
      },
    } as unknown as PassiveFlowPrismaClient;

    const data = await getPassiveFlowPageData(
      client,
      new Date("2026-06-10T12:00:00.000Z"),
    );

    expect(data.snapshotContexts).toHaveLength(1);
    expect(data.snapshotContexts[0]).toMatchObject({
      id: "snapshot-1",
      indexCode: "SP500",
      sourceName: "Demo Proxy Source",
      sourceType: "etf_holdings_proxy",
      snapshotDate: "2026-06-01",
      importDate: "2026-06-02",
      limitationNote:
        "Proxy snapshot context for educational market-structure analysis. Not official licensed index constituent data.",
    });
    expect(data.snapshotContexts[0].isOfficialIndexData).toBe(false);
    expect(data.snapshotContexts[0].freshness.status).toBe("fresh");
    expect(data.snapshotContexts[0].computedTotalWeight).toBe(1);
    expect(data.snapshotContexts[0].computedWeightQuality.status).toBe("clean");
    expect(data.snapshotContexts[0].qualityWarnings).toEqual([]);
    expect(data.defaultStatusLabel).toBe("Manual scenario assumptions");
  });

  it("labels stale or incomplete proxy snapshot contexts for review", async () => {
    const client = {
      index: {
        findMany: vi.fn().mockResolvedValue([
          { code: "SP500", name: "S&P 500", family: "S&P Dow Jones Indices" },
        ]),
      },
      holdingSnapshot: {
        findMany: vi.fn().mockResolvedValue([
          snapshot({
            snapshotDate: new Date("2026-04-01T00:00:00.000Z"),
            source: {
              name: "",
              sourceType: "",
              url: null,
              citationLabel: "",
              limitationNote: "",
            },
            limitationNote: "",
            totalWeight: decimal(1),
            _count: { holdings: 2 },
            holdings: [
              { ticker: "AAA", weight: decimal(0.8) },
              { ticker: "BBB", weight: decimal(0.35) },
            ],
          }),
        ]),
      },
    } as unknown as PassiveFlowPrismaClient;

    const data = await getPassiveFlowPageData(
      client,
      new Date("2026-06-10T12:00:00.000Z"),
    );

    expect(data.snapshotContexts[0].freshness.status).toBe("stale");
    expect(data.snapshotContexts[0].computedWeightQuality.status).toBe("invalid");
    expect(data.snapshotContexts[0].qualityWarnings).toEqual(
      expect.arrayContaining([
        "Proxy snapshot context is stale under the V1 freshness policy.",
        "Imported holding rows sum outside the accepted 95 to 105 range.",
        "Source name is missing.",
        "Source type is missing.",
        "Source URL or citation label is missing.",
        "Snapshot limitation note is missing.",
        "Source limitation note is missing.",
      ]),
    );
  });

  it("queries only active proxy snapshots that are not marked as official index data", async () => {
    const findMany = vi.fn().mockResolvedValue([]);
    const client = {
      index: { findMany: vi.fn().mockResolvedValue([]) },
      holdingSnapshot: { findMany },
    } as unknown as PassiveFlowPrismaClient;

    await getPassiveFlowPageData(client);

    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          status: "active",
          isProxyData: true,
          isOfficialIndexData: false,
        },
      }),
    );
  });

  it("keeps database-unavailable warnings generic for the UI", async () => {
    const client = {
      index: {
        findMany: vi.fn().mockRejectedValue(new Error("file:./dev.db")),
      },
      holdingSnapshot: {
        findMany: vi.fn().mockResolvedValue([]),
      },
    } as unknown as PassiveFlowPrismaClient;

    const data = await getPassiveFlowPageData(client);

    expect(data.snapshotContexts).toEqual([]);
    expect(data.warning).toBe(
      "Passive flow context database unavailable. Manual assumptions can still be entered.",
    );
    expect(data.warning).not.toContain("dev.db");
  });

  it("derives manual and database proxy status from the selected snapshot id", () => {
    const context = {
      id: "snapshot-1",
      label: "SP500 - DEMO_PROXY",
      indexCode: "SP500",
      indexName: "S&P 500",
      proxyInstrumentTicker: "DEMO_PROXY",
      proxyInstrumentName: "Demo Proxy Snapshot",
      sourceName: "Demo Proxy Source",
      sourceType: "etf_holdings_proxy",
      sourceUrl: "https://example.test/proxy.csv",
      citationLabel: "DEMO_PROXY_SOURCE",
      snapshotDate: "2026-06-01",
      importDate: "2026-06-02",
      limitationNote: "Proxy limitation note.",
      sourceLimitationNote: "Source limitation note.",
      totalWeight: 1,
      holdingCount: 3,
      isProxyData: true,
      isOfficialIndexData: false,
      freshness: {
        status: "fresh",
        label: "1 day old",
        ageDays: 1,
      },
      weightQuality: {
        status: "clean",
        label: "100.00%",
        totalWeightPercent: 100,
      },
      computedTotalWeight: 1,
      computedWeightQuality: {
        status: "clean",
        label: "100.00%",
        totalWeightPercent: 100,
      },
      qualityWarnings: [],
    };

    expect(derivePassiveFlowDataStatus(null, [context])).toMatchObject({
      statusLabel: "Manual scenario assumptions",
      selectedSnapshot: null,
    });
    expect(derivePassiveFlowDataStatus("snapshot-1", [context])).toMatchObject({
      statusLabel: "Database proxy snapshot context",
      selectedSnapshot: context,
    });
  });
});
