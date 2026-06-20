import { describe, expect, it, vi } from "vitest";
import {
  classifySnapshotFreshness,
  classifyWeightQuality,
  getMissingDataWarnings,
  getAdminDashboardStatus,
  getV1ReadinessChecklist,
  type SnapshotStatusItem,
} from "@/lib/admin-status";

const now = new Date("2026-06-19T12:00:00.000Z");

function snapshot(overrides: Partial<SnapshotStatusItem> = {}): SnapshotStatusItem {
  return {
    id: "snapshot-1",
    indexCode: "SP500",
    indexName: "S&P 500",
    proxyInstrumentTicker: "VOO",
    proxyInstrumentName: "Example proxy",
    sourceName: "Example source",
    sourceType: "etf_holdings_proxy",
    sourceUrl: "https://example.test/holdings.csv",
    citationLabel: "EXAMPLE_SOURCE",
    sourceLimitationNote:
      "Source-level ETF proxy limitation note. Not official licensed index data.",
    snapshotDate: "2026-06-12",
    importDate: "2026-06-13",
    totalWeight: 1,
    computedTotalWeight: 1,
    storedVsComputedWeightDifference: 0,
    holdingCount: 3,
    holdingWeightErrors: [],
    holdingWeightWarnings: [],
    status: "active",
    isProxyData: true,
    isOfficialIndexData: false,
    limitationNote:
      "ETF holdings proxy snapshot. This is not official licensed index constituent or weight data.",
    freshness: classifySnapshotFreshness("2026-06-12", now),
    weightQuality: classifyWeightQuality(1),
    computedWeightQuality: classifyWeightQuality(1),
    isPrimaryDashboardSnapshot: true,
    v1Eligible: true,
    ...overrides,
  };
}

describe("admin status helpers", () => {
  it("classifies snapshot freshness", () => {
    expect(classifySnapshotFreshness(null, now).status).toBe("missing");
    expect(classifySnapshotFreshness("2026-06-15", now).status).toBe("fresh");
    expect(classifySnapshotFreshness("2026-06-01", now).status).toBe("aging");
    expect(classifySnapshotFreshness("2026-05-01", now).status).toBe("stale");
    expect(classifySnapshotFreshness("2999-01-01", now)).toEqual(
      expect.objectContaining({
        status: "missing",
        label: "future snapshot date",
      }),
    );
    expect(classifySnapshotFreshness("not-a-date", now)).toEqual(
      expect.objectContaining({
        status: "missing",
        label: "invalid snapshot date",
      }),
    );
  });

  it("classifies total weight quality from decimal weights", () => {
    expect(classifyWeightQuality(null).status).toBe("missing");
    expect(classifyWeightQuality(1).status).toBe("clean");
    expect(classifyWeightQuality(0.97).status).toBe("warning");
    expect(classifyWeightQuality(1.04).status).toBe("warning");
    expect(classifyWeightQuality(1.08).status).toBe("invalid");
  });

  it("reports missing and stale data warnings", () => {
    expect(getMissingDataWarnings([], { databaseOk: true, seedDataOk: true })).toEqual(
      expect.arrayContaining(["No active holdings snapshots are available."]),
    );
    expect(
      getMissingDataWarnings(
        [
          snapshot({
            sourceName: "",
            sourceType: "",
            sourceUrl: null,
            citationLabel: "",
            holdingCount: 0,
            computedTotalWeight: null,
            storedVsComputedWeightDifference: null,
            sourceLimitationNote: "",
            limitationNote: "",
            importDate: "invalid date",
            freshness: classifySnapshotFreshness("2026-05-01", now),
            weightQuality: classifyWeightQuality(1.08),
            computedWeightQuality: classifyWeightQuality(null),
            isPrimaryDashboardSnapshot: false,
            v1Eligible: false,
          }),
        ],
        { databaseOk: true, seedDataOk: true },
      ),
    ).toEqual(
      expect.arrayContaining([
        "SP500 has no imported holdings.",
        "SP500 snapshot is stale.",
        "SP500 is missing source URL or citation label.",
        "SP500 is missing source name.",
        "SP500 is missing source type.",
        "SP500 is missing a limitation note.",
        "SP500 is missing a source limitation note.",
        "SP500 import date is missing or invalid.",
        "SP500 total weight is outside the accepted 95 to 105 range.",
        "SP500 active snapshot is not V1 eligible for dashboard readiness.",
      ]),
    );
    expect(
      getMissingDataWarnings(
        [
          snapshot({
            computedTotalWeight: 0.97,
            storedVsComputedWeightDifference: 0.03,
            holdingWeightWarnings: [
              "Total weight 0.9700 is outside the 0.95 to 1.05 review range.",
            ],
            computedWeightQuality: classifyWeightQuality(0.97),
            isPrimaryDashboardSnapshot: false,
            v1Eligible: false,
          }),
        ],
        { databaseOk: true, seedDataOk: true },
      ),
    ).toEqual(
      expect.arrayContaining([
        "SP500 stored total weight differs from imported rows.",
        "SP500 is active but is not the primary proxy snapshot used by the concentration dashboard.",
        "SP500 active snapshot is not V1 eligible for dashboard readiness.",
      ]),
    );
    expect(
      getMissingDataWarnings(
        [
          snapshot({
            totalWeight: null,
            weightQuality: classifyWeightQuality(null),
            storedVsComputedWeightDifference: null,
            v1Eligible: false,
          }),
        ],
        { databaseOk: true, seedDataOk: true },
      ),
    ).toEqual(
      expect.arrayContaining([
        "SP500 total weight is missing.",
        "SP500 active snapshot is not V1 eligible for dashboard readiness.",
      ]),
    );
    expect(getMissingDataWarnings([], { databaseOk: false, seedDataOk: false })).toEqual(
      expect.arrayContaining([
        "Database connection problem. Admin status could not be fully loaded.",
        "Seed data is missing. Run the project seed before V1 review.",
      ]),
    );
  });

  it("returns V1 readiness checklist items for the final audit", () => {
    const checklist = getV1ReadinessChecklist({
      hasActiveSnapshots: true,
      hasEligibleSnapshots: false,
      adminProtected: true,
      researchPostCount: 6,
      hasPackageChecks: true,
    });

    expect(checklist.map((item) => item.label)).toEqual(
      expect.arrayContaining([
        "Methodology page",
        "Database connection",
        "Seed data",
        "Concentration dashboard",
        "CSV snapshot importer",
        "Passive flow model",
        "Research archive",
        "Admin protection",
        "Tests/build status",
      ]),
    );
    expect(checklist.find((item) => item.label === "Admin protection")?.status).toBe(
      "ready",
    );
    expect(
      checklist.find((item) => item.label === "Concentration dashboard")?.status,
    ).toBe("warning");
  });

  it("handles production database configuration failure gracefully", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("DATABASE_URL", "");

    const status = await getAdminDashboardStatus(undefined, now);

    expect(status.databaseOk).toBe(false);
    expect(status.seedDataOk).toBe(false);
    expect(status.warnings).toEqual(
      expect.arrayContaining([
        "Database connection problem. Admin status could not be fully loaded.",
      ]),
    );

    vi.unstubAllEnvs();
  });

  it("uses the primary concentration snapshot for dashboard readiness", async () => {
    const mockClient = {
      holdingSnapshot: {
        findMany: async () => [
          {
            id: "newer-empty",
            snapshotDate: new Date("2026-06-18T00:00:00.000Z"),
            importDate: new Date("2026-06-18T00:00:00.000Z"),
            createdAt: new Date("2026-06-18T00:00:00.000Z"),
            totalWeight: { toString: () => "1" },
            status: "active",
            isProxyData: true,
            isOfficialIndexData: false,
            proxyInstrumentTicker: "EMPTY",
            proxyInstrumentName: "Empty proxy",
            limitationNote: "ETF holdings proxy snapshot limitation.",
            index: { code: "SP500", name: "S&P 500" },
            source: {
              name: "Proxy source",
              sourceType: "etf_holdings_proxy",
              url: null,
              citationLabel: "PROXY_SOURCE",
              limitationNote: "Source limitation.",
            },
            _count: { holdings: 0 },
            holdings: [],
          },
          {
            id: "primary-ready",
            snapshotDate: new Date("2026-06-12T00:00:00.000Z"),
            importDate: new Date("2026-06-13T00:00:00.000Z"),
            createdAt: new Date("2026-06-13T00:00:00.000Z"),
            totalWeight: { toString: () => "1" },
            status: "active",
            isProxyData: true,
            isOfficialIndexData: false,
            proxyInstrumentTicker: "VOO",
            proxyInstrumentName: "Proxy ETF",
            limitationNote: "ETF holdings proxy snapshot limitation.",
            index: { code: "SP500", name: "S&P 500" },
            source: {
              name: "Proxy source",
              sourceType: "etf_holdings_proxy",
              url: null,
              citationLabel: "PROXY_SOURCE",
              limitationNote: "Source limitation.",
            },
            _count: { holdings: 2 },
            holdings: [
              { ticker: "AAA", weight: { toString: () => "0.6" } },
              { ticker: "BBB", weight: { toString: () => "0.4" } },
            ],
          },
        ],
      },
      index: { count: async () => 1 },
      dataSource: { count: async () => 1 },
    };

    const status = await getAdminDashboardStatus(
      mockClient as never,
      new Date("2026-06-19T12:00:00.000Z"),
    );

    expect(status.activeSnapshots[0].isPrimaryDashboardSnapshot).toBe(false);
    expect(status.activeSnapshots[1].isPrimaryDashboardSnapshot).toBe(true);
    expect(
      status.readinessChecklist.find(
        (item) => item.label === "Concentration dashboard",
      )?.status,
    ).toBe("ready");
  });
});
