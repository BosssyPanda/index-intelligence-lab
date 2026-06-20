import { afterAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/db";

const CORE_INDEX_CODES = ["SP500", "NDX100", "DJIA", "RUT2000"];

describe("Phase 2 seed data", () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("contains exactly the four core methodology-level indices", async () => {
    const indices = await prisma.index.findMany({
      orderBy: { code: "asc" },
      select: { code: true },
    });

    expect(indices.map((index) => index.code).sort()).toEqual(
      CORE_INDEX_CODES.sort(),
    );
  });

  it("links each seeded index to at least one methodology rule", async () => {
    const indices = await prisma.index.findMany({
      include: { methodologyRules: true },
    });

    expect(indices).toHaveLength(4);
    for (const index of indices) {
      expect(index.methodologyRules.length).toBeGreaterThanOrEqual(1);
    }
  });

  it("links every methodology rule to a DataSource", async () => {
    const rules = await prisma.indexMethodologyRule.findMany({
      include: { source: true },
    });

    expect(rules.length).toBeGreaterThanOrEqual(4);
    for (const rule of rules) {
      expect(rule.source.id).toBe(rule.sourceId);
      expect(rule.source.licenseNote.length).toBeGreaterThan(0);
      expect(rule.source.limitationNote.length).toBeGreaterThan(0);
    }
  });

  it("seeds a manual CSV source category without importing CSV data", async () => {
    const manualCsvSource = await prisma.dataSource.findUnique({
      where: { citationLabel: "MANUAL_CSV_IMPORTS" },
    });

    expect(manualCsvSource?.sourceType).toBe("manual_csv_import");
    expect(manualCsvSource?.limitationNote).toContain("Placeholder source category only");
  });

  it("does not seed fake holdings, current weights, or price snapshots", async () => {
    const [holdingCount, priceSnapshotCount] = await Promise.all([
      prisma.holding.count(),
      prisma.priceSnapshot.count(),
    ]);

    expect(holdingCount).toBe(0);
    expect(priceSnapshotCount).toBe(0);
  });
});
