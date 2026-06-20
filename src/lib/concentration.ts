export type WeightUnit = "decimal" | "percent";

export type WeightedHolding = {
  ticker?: string;
  weight?: number | null;
};

export type HoldingReturnInput = {
  ticker: string;
  weight: number;
  returnValue: number;
};

export type HoldingReturnContribution = HoldingReturnInput & {
  contribution: number;
};

export type HoldingWeightValidation = {
  ok: boolean;
  errors: string[];
  warnings: string[];
  totalWeight: number;
};

function labelForHolding(holding: WeightedHolding, index: number) {
  return holding.ticker ?? `row ${index + 1}`;
}

function assertFiniteNumber(
  value: number | null | undefined,
  label: string,
): asserts value is number {
  if (value === null || value === undefined) {
    throw new Error(`${label} is missing.`);
  }

  if (!Number.isFinite(value)) {
    throw new Error(`${label} must be a finite number.`);
  }
}

export function normalizeWeight(value: number | null | undefined, unit: WeightUnit) {
  assertFiniteNumber(value, "Weight");

  if (value < 0) {
    throw new Error("Weight cannot be negative.");
  }

  if (unit === "decimal") {
    if (value > 1) {
      throw new Error(
        "Decimal weights must be between 0 and 1. Use unit 'percent' for percentage-point inputs.",
      );
    }

    return value;
  }

  if (value > 100) {
    throw new Error("Percent weights must be between 0 and 100.");
  }

  return value / 100;
}

function decimalWeight(holding: WeightedHolding, index: number) {
  try {
    return normalizeWeight(holding.weight, "decimal");
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`${labelForHolding(holding, index)}: ${error.message}`);
    }

    throw error;
  }
}

function assertValidHoldingWeights(holdings: WeightedHolding[]) {
  const validation = validateHoldingWeights(holdings);

  if (!validation.ok) {
    throw new Error(validation.errors.join(" "));
  }
}

export function sortHoldingsByWeight<T extends WeightedHolding>(holdings: T[]) {
  return [...holdings].sort((a, b) => {
    const aWeight = Number.isFinite(a.weight)
      ? Number(a.weight)
      : Number.NEGATIVE_INFINITY;
    const bWeight = Number.isFinite(b.weight)
      ? Number(b.weight)
      : Number.NEGATIVE_INFINITY;

    return bWeight - aWeight;
  });
}

export function calculateTopNWeight(holdings: WeightedHolding[], n: number) {
  if (holdings.length === 0 || n <= 0) {
    return 0;
  }

  assertValidHoldingWeights(holdings);

  return sortHoldingsByWeight(holdings)
    .slice(0, n)
    .reduce((sum, holding, index) => sum + decimalWeight(holding, index), 0);
}

export function calculateTop5Weight(holdings: WeightedHolding[]) {
  return calculateTopNWeight(holdings, 5);
}

export function calculateTop10Weight(holdings: WeightedHolding[]) {
  return calculateTopNWeight(holdings, 10);
}

export function calculateHHI(holdings: WeightedHolding[]) {
  assertValidHoldingWeights(holdings);

  return holdings.reduce((sum, holding, index) => {
    const weight = decimalWeight(holding, index);

    return sum + weight ** 2;
  }, 0);
}

export function calculateEffectiveNumberOfStocks(hhi: number) {
  assertFiniteNumber(hhi, "HHI");

  if (hhi <= 0) {
    throw new Error("HHI must be greater than zero to calculate effective number of stocks.");
  }

  return 1 / hhi;
}

export function calculateReturnContribution(
  weight: number,
  securityReturn: number,
) {
  const normalizedWeight = normalizeWeight(weight, "decimal");

  assertFiniteNumber(securityReturn, "Security return");

  return normalizedWeight * securityReturn;
}

export function calculateIndexReturnContribution(
  holdings: HoldingReturnInput[],
) {
  const rows: HoldingReturnContribution[] = holdings.map((holding) => ({
    ...holding,
    contribution: calculateReturnContribution(
      holding.weight,
      holding.returnValue,
    ),
  }));

  return {
    rows,
    totalReturn: rows.reduce((sum, row) => sum + row.contribution, 0),
  };
}

export function calculateDrawdownImpact(
  groupWeight: number,
  shockPercentage: number,
) {
  const normalizedGroupWeight = normalizeWeight(groupWeight, "decimal");

  assertFiniteNumber(shockPercentage, "Shock percentage");

  if (shockPercentage > 0) {
    throw new Error("Drawdown shock must be zero or negative.");
  }

  return normalizedGroupWeight * shockPercentage;
}

export function validateHoldingWeights(
  holdings: WeightedHolding[],
): HoldingWeightValidation {
  const errors: string[] = [];
  const warnings: string[] = [];
  let totalWeight = 0;

  holdings.forEach((holding, index) => {
    const label = labelForHolding(holding, index);

    if (holding.weight === null || holding.weight === undefined) {
      errors.push(`${label}: weight is missing.`);
      return;
    }

    if (!Number.isFinite(holding.weight)) {
      errors.push(`${label}: weight must be a finite number.`);
      return;
    }

    if (holding.weight < 0) {
      errors.push(`${label}: weight cannot be negative.`);
      return;
    }

    if (holding.weight > 1) {
      errors.push(
        `${label}: weight must be a decimal between 0 and 1, not a percentage point value.`,
      );
      return;
    }

    totalWeight += holding.weight;
  });

  if (errors.length === 0 && holdings.length > 0) {
    if (totalWeight < 0.95 || totalWeight > 1.05) {
      warnings.push(
        `Total weight ${totalWeight.toFixed(4)} is outside the 0.95 to 1.05 review range.`,
      );
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    totalWeight,
  };
}
