import { describe, expect, it } from "vitest";
import {
  calculateDrawdownImpact,
  calculateEffectiveNumberOfStocks,
  calculateHHI,
  calculateIndexReturnContribution,
  calculateReturnContribution,
  calculateTop10Weight,
  calculateTop5Weight,
  calculateTopNWeight,
  normalizeWeight,
  sortHoldingsByWeight,
  validateHoldingWeights,
} from "@/lib/concentration";

const holding = (ticker: string, weight: number) => ({ ticker, weight });

describe("concentration formula utilities", () => {
  it("normalizes percent and decimal weights with explicit units", () => {
    expect(normalizeWeight(5, "percent")).toBeCloseTo(0.05);
    expect(normalizeWeight(0.05, "decimal")).toBeCloseTo(0.05);
  });

  it("rejects decimal and percent unit misuse", () => {
    expect(() => normalizeWeight(5, "decimal")).toThrow(/decimal/i);
    expect(() => normalizeWeight(120, "percent")).toThrow(/percent/i);
    expect(() => normalizeWeight(-1, "percent")).toThrow(/negative/i);
    expect(() => normalizeWeight(Number.NaN, "decimal")).toThrow(/finite/i);
  });

  it("sorts holdings by weight without mutating the input", () => {
    const holdings = [
      holding("DEMO_B", 0.1),
      holding("DEMO_A", 0.4),
      holding("DEMO_C", 0.2),
    ];

    const sorted = sortHoldingsByWeight(holdings);

    expect(sorted.map((row) => row.ticker)).toEqual([
      "DEMO_A",
      "DEMO_C",
      "DEMO_B",
    ]);
    expect(holdings.map((row) => row.ticker)).toEqual([
      "DEMO_B",
      "DEMO_A",
      "DEMO_C",
    ]);
  });

  it("calculates top 5 and top 10 weight after sorting", () => {
    const holdings = [
      holding("DEMO_F", 0.02),
      holding("DEMO_A", 0.2),
      holding("DEMO_C", 0.12),
      holding("DEMO_B", 0.16),
      holding("DEMO_E", 0.04),
      holding("DEMO_D", 0.08),
      holding("DEMO_G", 0.01),
      holding("DEMO_H", 0.01),
      holding("DEMO_I", 0.01),
      holding("DEMO_J", 0.01),
      holding("DEMO_K", 0.01),
    ];

    expect(calculateTop5Weight(holdings)).toBeCloseTo(0.6);
    expect(calculateTop10Weight(holdings)).toBeCloseTo(0.66);
    expect(calculateTopNWeight(holdings, 3)).toBeCloseTo(0.48);
  });

  it("handles fewer than 5 or 10 holdings and empty holdings", () => {
    const holdings = [holding("DEMO_A", 0.7), holding("DEMO_B", 0.3)];

    expect(calculateTop5Weight(holdings)).toBeCloseTo(1);
    expect(calculateTop10Weight(holdings)).toBeCloseTo(1);
    expect(calculateTop5Weight([])).toBe(0);
    expect(calculateTop10Weight([])).toBe(0);
  });

  it("calculates HHI and effective number of stocks", () => {
    const holdings = [
      holding("DEMO_A", 0.5),
      holding("DEMO_B", 0.25),
      holding("DEMO_C", 0.25),
    ];
    const hhi = calculateHHI(holdings);

    expect(hhi).toBeCloseTo(0.375);
    expect(calculateEffectiveNumberOfStocks(hhi)).toBeCloseTo(2.666666);
  });

  it("rejects invalid HHI values for effective number of stocks", () => {
    expect(() => calculateEffectiveNumberOfStocks(0)).toThrow(/greater than zero/i);
    expect(() => calculateEffectiveNumberOfStocks(-0.1)).toThrow(
      /greater than zero/i,
    );
    expect(() => calculateEffectiveNumberOfStocks(Number.NaN)).toThrow(/finite/i);
  });

  it("handles a single 100 percent holding", () => {
    const holdings = [holding("DEMO_A", 1)];

    expect(calculateTop5Weight(holdings)).toBe(1);
    expect(calculateHHI(holdings)).toBe(1);
    expect(calculateEffectiveNumberOfStocks(1)).toBe(1);
  });

  it("calculates return contribution and total index return", () => {
    expect(calculateReturnContribution(0.25, 0.08)).toBeCloseTo(0.02);

    const result = calculateIndexReturnContribution([
      { ticker: "DEMO_A", weight: 0.4, returnValue: 0.1 },
      { ticker: "DEMO_B", weight: 0.6, returnValue: -0.05 },
    ]);

    expect(result.rows[0]).toMatchObject({
      ticker: "DEMO_A",
      weight: 0.4,
      returnValue: 0.1,
    });
    expect(result.rows[0]?.contribution).toBeCloseTo(0.04);
    expect(result.rows[1]).toMatchObject({
      ticker: "DEMO_B",
      weight: 0.6,
      returnValue: -0.05,
    });
    expect(result.rows[1]?.contribution).toBeCloseTo(-0.03);
    expect(result.totalReturn).toBeCloseTo(0.01);
  });

  it("calculates drawdown impact only for negative shocks", () => {
    expect(calculateDrawdownImpact(0.5, -0.2)).toBeCloseTo(-0.1);
    expect(() => calculateDrawdownImpact(0.5, 0.2)).toThrow(/negative/i);
  });

  it("validates missing, negative, and unusual total weights", () => {
    expect(validateHoldingWeights([holding("DEMO_A", 0.6), holding("DEMO_B", 0.4)]).ok).toBe(true);

    const negative = validateHoldingWeights([holding("DEMO_A", -0.1)]);
    expect(negative.ok).toBe(false);
    expect(negative.errors.join(" ")).toMatch(/negative/i);

    const missing = validateHoldingWeights([
      { ticker: "DEMO_A", weight: undefined },
    ]);
    expect(missing.ok).toBe(false);
    expect(missing.errors.join(" ")).toMatch(/missing/i);

    const lowTotal = validateHoldingWeights([holding("DEMO_A", 0.5)]);
    expect(lowTotal.ok).toBe(true);
    expect(lowTotal.warnings.join(" ")).toMatch(/outside/i);
  });
});
