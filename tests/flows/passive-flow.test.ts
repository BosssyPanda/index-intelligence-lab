import { describe, expect, it } from "vitest";
import {
  calculateDaysToTrade,
  calculateExitPressure,
  calculateFloatAbsorption,
  calculatePassiveDemand,
  calculatePassiveFlowDollars,
  calculatePassiveFlowShares,
  calculatePrimaryScenario,
  calculateReweightingDemand,
  calculateScenarioTable,
  calculateShareVolumeDaysToTrade,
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

  it("calculates passive demand, share pressure, days to trade, and float absorption", () => {
    const demand = calculatePassiveFlowDollars(100_000_000_000, 0.01, 0);
    const shares = calculatePassiveFlowShares(demand, 100);

    expect(demand).toBe(1_000_000_000);
    expect(calculatePassiveDemand(100_000_000_000, 0.01)).toBe(demand);
    expect(shares).toBe(10_000_000);
    expect(calculateShareVolumeDaysToTrade(shares, 5_000_000)).toBeCloseTo(2);
    expect(calculateDaysToTrade(demand, 250_000_000)).toBeCloseTo(4);
    expect(calculateFloatAbsorption(shares, 200_000_000)).toBeCloseTo(0.05);
  });

  it("calculates signed reweighting demand from target minus current weight", () => {
    expect(calculateReweightingDemand(100_000_000_000, 0.03, 0.01)).toBeCloseTo(
      -2_000_000_000,
    );
    expect(calculateReweightingDemand(100_000_000_000, 0.01, 0.03)).toBeCloseTo(
      2_000_000_000,
    );
  });

  it("calculates signed exit pressure from zero target weight", () => {
    expect(calculateExitPressure(100_000_000_000, 0.015)).toBeCloseTo(
      -1_500_000_000,
    );
  });

  it("builds the required preset scenario table with heuristic severity labels", () => {
    const rows = calculateScenarioTable({
      trackingAum: 100_000_000_000,
      price: 100,
      averageDailyVolume: 5_000_000,
      averageDailyDollarVolume: 500_000_000,
      floatShares: 500_000_000,
    });

    expect(rows.map((row) => row.weightPercent)).toEqual([
      0.25, 0.5, 1, 3, 5,
    ]);
    expect(rows[2].estimatedPassiveDemand).toBe(1_000_000_000);
    expect(rows[2].passiveFlowShares).toBe(10_000_000);
    expect(rows[2].daysToTrade).toBeCloseTo(2);
    expect(rows[2].dollarVolumeDaysToTrade).toBeCloseTo(2);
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
        price: 100,
        averageDailyVolume: 1_000_000,
        averageDailyDollarVolume: 100_000_000,
        floatShares: 100_000_000,
      }).ok,
    ).toBe(true);

    const validation = validatePassiveFlowInputs({
      scenarioType: "new_inclusion",
      trackingAum: -1,
      indexWeightPercent: null,
      price: 0,
      averageDailyVolume: 0,
      averageDailyDollarVolume: 0,
      floatShares: 0,
    });

    expect(validation.ok).toBe(false);
    expect(validation.errors.join(" ")).toMatch(/tracking AUM/i);
    expect(validation.errors.join(" ")).toMatch(/hypothetical index weight/i);
    expect(validation.errors.join(" ")).toMatch(/price/i);
    expect(validation.errors.join(" ")).toMatch(/average daily share volume/i);
    expect(validation.errors.join(" ")).toMatch(/average daily dollar volume/i);
    expect(validation.errors.join(" ")).toMatch(/float shares/i);
  });

  it("uses absolute size for days-to-trade and signed size for float absorption", () => {
    expect(calculateDaysToTrade(-1_000, 100)).toBe(10);
    expect(calculateShareVolumeDaysToTrade(-50, 10)).toBe(5);
    expect(calculateFloatAbsorption(-50, 1_000)).toBeCloseTo(-0.05);
  });

  it("rejects zero denominator formula inputs directly", () => {
    expect(() => calculateDaysToTrade(100, 0)).toThrow(
      /average daily dollar volume/i,
    );
    expect(() => calculateShareVolumeDaysToTrade(100, 0)).toThrow(
      /average daily share volume/i,
    );
    expect(() => calculateFloatAbsorption(100, 0)).toThrow(
      /float shares/i,
    );
  });

  it("validates scenario-specific weights for reweighting and exit cases", () => {
    const reweighting = validatePassiveFlowInputs({
      scenarioType: "reweighting",
      trackingAum: 100_000_000,
      oldIndexWeightPercent: 3,
      newIndexWeightPercent: 1,
      price: 100,
      averageDailyVolume: 1_000_000,
      averageDailyDollarVolume: 10_000_000,
      floatShares: 100_000_000,
    });
    const exit = validatePassiveFlowInputs({
      scenarioType: "exit_removal",
      trackingAum: 100_000_000,
      oldIndexWeightPercent: 3,
      price: 100,
      averageDailyVolume: 1_000_000,
      averageDailyDollarVolume: 10_000_000,
      floatShares: 100_000_000,
    });

    expect(reweighting.ok).toBe(true);
    expect(exit.ok).toBe(true);
  });

  it("rejects invalid scenario types at runtime", () => {
    const validation = validatePassiveFlowInputs({
      scenarioType: "invalid_scenario" as never,
      trackingAum: 100_000_000,
      indexWeightPercent: 1,
      price: 100,
      averageDailyVolume: 1_000_000,
      averageDailyDollarVolume: 10_000_000,
      floatShares: 100_000_000,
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
        currentIndexWeight: 0,
        indexWeight: null,
        oldIndexWeight: null,
        newIndexWeight: null,
        price: 100,
        averageDailyVolume: 1_000_000,
        averageDailyDollarVolume: 10_000_000,
        floatShares: 100_000_000,
        notes: "",
        selectedSnapshotId: null,
      }),
    ).toThrow(/hypothetical index weight/i);
  });

  it("formats large model outputs without unstable precision", () => {
    expect(
      formatPassiveFlowOutput({
        estimatedPassiveDemand: 1_250_000_000,
        passiveFlowShares: 10_000_000,
        daysToTrade: 2.3456,
        dollarVolumeDaysToTrade: 5,
        floatAbsorption: 0.03789,
      }),
    ).toEqual({
      estimatedPassiveDemand: "$1.25B",
      passiveFlowShares: "10,000,000 shares",
      daysToTrade: "2.35 days",
      dollarVolumeDaysToTrade: "5.00 days",
      floatAbsorption: "3.79%",
    });
  });
});
