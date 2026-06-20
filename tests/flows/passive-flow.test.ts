import { describe, expect, it } from "vitest";
import {
  calculateDaysToTrade,
  calculateExitPressure,
  calculateFloatAbsorption,
  calculatePassiveDemand,
  calculatePrimaryScenario,
  calculateReweightingDemand,
  calculateScenarioTable,
  classifyDaysToTradeSeverity,
  classifyFloatAbsorptionSeverity,
  formatPassiveFlowOutput,
  normalizePercentInputToDecimal,
  validatePassiveFlowInputs,
} from "@/lib/passive-flow";

describe("passive flow formula engine", () => {
  it("converts UI percentage-point inputs to decimal weights explicitly", () => {
    expect(normalizePercentInputToDecimal(1.25)).toBeCloseTo(0.0125);
    expect(normalizePercentInputToDecimal("0.25")).toBeCloseTo(0.0025);
    expect(normalizePercentInputToDecimal(0.01)).toBeCloseTo(0.0001);
  });

  it("calculates passive demand, days to trade, and float absorption", () => {
    const demand = calculatePassiveDemand(100_000_000_000, 0.01);

    expect(demand).toBe(1_000_000_000);
    expect(calculateDaysToTrade(demand, 250_000_000)).toBeCloseTo(4);
    expect(calculateFloatAbsorption(demand, 20_000_000_000)).toBeCloseTo(0.05);
  });

  it("calculates reweighting demand from absolute old and new weight difference", () => {
    expect(calculateReweightingDemand(100_000_000_000, 0.03, 0.01)).toBeCloseTo(
      2_000_000_000,
    );
    expect(calculateReweightingDemand(100_000_000_000, 0.01, 0.03)).toBeCloseTo(
      2_000_000_000,
    );
  });

  it("calculates exit pressure from the old index weight", () => {
    expect(calculateExitPressure(100_000_000_000, 0.015)).toBeCloseTo(
      1_500_000_000,
    );
  });

  it("builds the required preset scenario table with heuristic severity labels", () => {
    const rows = calculateScenarioTable({
      trackingAum: 100_000_000_000,
      averageDailyDollarVolume: 500_000_000,
      floatAdjustedMarketCap: 50_000_000_000,
    });

    expect(rows.map((row) => row.weightPercent)).toEqual([
      0.25, 0.5, 1, 3, 5,
    ]);
    expect(rows[2].estimatedPassiveDemand).toBe(1_000_000_000);
    expect(rows[2].daysToTrade).toBeCloseTo(2);
    expect(rows[2].floatAbsorption).toBeCloseTo(0.02);
    expect(rows[2].daysToTradeSeverity).toBe("Moderate");
    expect(rows[2].floatAbsorptionSeverity).toBe("Moderate");
  });

  it("classifies days-to-trade and float-absorption severity conservatively", () => {
    expect(classifyDaysToTradeSeverity(0.99)).toBe("Low");
    expect(classifyDaysToTradeSeverity(2.99)).toBe("Moderate");
    expect(classifyDaysToTradeSeverity(9.99)).toBe("Elevated");
    expect(classifyDaysToTradeSeverity(10)).toBe("Severe");

    expect(classifyFloatAbsorptionSeverity(0.0099)).toBe("Low");
    expect(classifyFloatAbsorptionSeverity(0.0499)).toBe("Moderate");
    expect(classifyFloatAbsorptionSeverity(0.0999)).toBe("Elevated");
    expect(classifyFloatAbsorptionSeverity(0.1)).toBe("Severe");
  });

  it("allows zero tracking AUM but rejects missing, negative, and zero-denominator inputs", () => {
    expect(
      validatePassiveFlowInputs({
        scenarioType: "new_inclusion",
        trackingAum: 0,
        indexWeightPercent: 1,
        averageDailyDollarVolume: 100_000_000,
        floatAdjustedMarketCap: 10_000_000_000,
      }).ok,
    ).toBe(true);

    const validation = validatePassiveFlowInputs({
      scenarioType: "new_inclusion",
      trackingAum: -1,
      indexWeightPercent: null,
      averageDailyDollarVolume: 0,
      floatAdjustedMarketCap: 0,
    });

    expect(validation.ok).toBe(false);
    expect(validation.errors.join(" ")).toMatch(/tracking AUM/i);
    expect(validation.errors.join(" ")).toMatch(/hypothetical index weight/i);
    expect(validation.errors.join(" ")).toMatch(/average daily dollar volume/i);
    expect(validation.errors.join(" ")).toMatch(/float-adjusted market cap/i);
  });

  it("rejects negative modeled-demand ratio inputs", () => {
    expect(() => calculateDaysToTrade(-1, 100)).toThrow(
      /estimated passive demand/i,
    );
    expect(() => calculateFloatAbsorption(-1, 100)).toThrow(
      /estimated passive demand/i,
    );
  });

  it("rejects zero denominator formula inputs directly", () => {
    expect(() => calculateDaysToTrade(100, 0)).toThrow(
      /average daily dollar volume/i,
    );
    expect(() => calculateFloatAbsorption(100, 0)).toThrow(
      /float-adjusted market cap/i,
    );
  });

  it("validates scenario-specific weights for reweighting and exit cases", () => {
    const reweighting = validatePassiveFlowInputs({
      scenarioType: "reweighting",
      trackingAum: 100_000_000,
      oldIndexWeightPercent: 3,
      newIndexWeightPercent: 1,
      averageDailyDollarVolume: 10_000_000,
      floatAdjustedMarketCap: 1_000_000_000,
    });
    const exit = validatePassiveFlowInputs({
      scenarioType: "exit_removal",
      trackingAum: 100_000_000,
      oldIndexWeightPercent: 3,
      averageDailyDollarVolume: 10_000_000,
      floatAdjustedMarketCap: 1_000_000_000,
    });

    expect(reweighting.ok).toBe(true);
    expect(exit.ok).toBe(true);
  });

  it("rejects invalid scenario types at runtime", () => {
    const validation = validatePassiveFlowInputs({
      scenarioType: "invalid_scenario" as never,
      trackingAum: 100_000_000,
      indexWeightPercent: 1,
      averageDailyDollarVolume: 10_000_000,
      floatAdjustedMarketCap: 1_000_000_000,
    });

    expect(validation.ok).toBe(false);
    expect(validation.errors.join(" ")).toMatch(/scenario type/i);
  });

  it("does not silently coerce missing normalized scenario weights to zero", () => {
    expect(() =>
      calculatePrimaryScenario({
        scenarioType: "new_inclusion",
        scenarioLabel: "",
        trackingAum: 100_000_000,
        indexWeight: null,
        oldIndexWeight: null,
        newIndexWeight: null,
        averageDailyDollarVolume: 10_000_000,
        floatAdjustedMarketCap: 1_000_000_000,
        notes: "",
        selectedSnapshotId: null,
      }),
    ).toThrow(/hypothetical index weight/i);
  });

  it("formats large model outputs without unstable precision", () => {
    expect(
      formatPassiveFlowOutput({
        estimatedPassiveDemand: 1_250_000_000,
        daysToTrade: 2.3456,
        floatAbsorption: 0.03789,
      }),
    ).toEqual({
      estimatedPassiveDemand: "$1.25B",
      daysToTrade: "2.35 days",
      floatAbsorption: "3.79%",
    });
  });
});
