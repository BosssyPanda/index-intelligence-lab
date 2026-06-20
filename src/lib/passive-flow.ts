export const PASSIVE_FLOW_PRESET_WEIGHTS_PERCENT = [0.25, 0.5, 1, 3, 5] as const;

export type PassiveFlowScenarioType =
  | "new_inclusion"
  | "reweighting"
  | "exit_removal";

const PASSIVE_FLOW_SCENARIO_TYPES = [
  "new_inclusion",
  "reweighting",
  "exit_removal",
] as const;

export type PassiveFlowSeverity = "Low" | "Moderate" | "Elevated" | "Severe";

export type NumericInput = string | number | null | undefined;

export type PassiveFlowInput = {
  scenarioType: PassiveFlowScenarioType;
  scenarioLabel?: string | null;
  trackingAum: NumericInput;
  currentIndexWeightPercent?: NumericInput;
  indexWeightPercent?: NumericInput;
  oldIndexWeightPercent?: NumericInput;
  newIndexWeightPercent?: NumericInput;
  price: NumericInput;
  averageDailyVolume: NumericInput;
  averageDailyDollarVolume: NumericInput;
  floatShares: NumericInput;
  notes?: string | null;
  selectedSnapshotId?: string | null;
};

export type NormalizedPassiveFlowInput = {
  scenarioType: PassiveFlowScenarioType;
  scenarioLabel: string;
  trackingAum: number;
  currentIndexWeight: number;
  indexWeight: number | null;
  oldIndexWeight: number | null;
  newIndexWeight: number | null;
  price: number;
  averageDailyVolume: number;
  averageDailyDollarVolume: number;
  floatShares: number;
  notes: string;
  selectedSnapshotId: string | null;
};

export type PassiveFlowValidation = {
  ok: boolean;
  errors: string[];
  normalizedInput: NormalizedPassiveFlowInput | null;
};

export type PassiveFlowScenarioRow = {
  weightPercent: number;
  weight: number;
  estimatedPassiveDemand: number;
  passiveFlowShares: number;
  daysToTrade: number;
  dollarVolumeDaysToTrade: number;
  floatAbsorption: number;
  daysToTradeSeverity: PassiveFlowSeverity;
  floatAbsorptionSeverity: PassiveFlowSeverity;
};

export type PassiveFlowFormattedOutput = {
  estimatedPassiveDemand: string;
  passiveFlowShares: string;
  daysToTrade: string;
  dollarVolumeDaysToTrade: string;
  floatAbsorption: string;
};

function parseNumericInput(value: NumericInput, label: string) {
  if (value === null || value === undefined) {
    throw new Error(`${label} is required.`);
  }

  if (typeof value === "string" && value.trim().length === 0) {
    throw new Error(`${label} is required.`);
  }

  const parsed =
    typeof value === "number" ? value : Number(String(value).trim());

  if (!Number.isFinite(parsed)) {
    throw new Error(`${label} must be a finite number.`);
  }

  return parsed;
}

function assertNonNegative(value: number, label: string) {
  if (!Number.isFinite(value)) {
    throw new Error(`${label} must be a finite number.`);
  }

  if (value < 0) {
    throw new Error(`${label} cannot be negative.`);
  }
}

function assertPositive(value: number, label: string) {
  if (!Number.isFinite(value)) {
    throw new Error(`${label} must be a finite number.`);
  }

  if (value <= 0) {
    throw new Error(`${label} must be greater than zero.`);
  }
}

function assertFiniteNumber(value: number, label: string) {
  if (!Number.isFinite(value)) {
    throw new Error(`${label} must be a finite number.`);
  }
}

function assertDecimalWeight(value: number, label: string) {
  if (!Number.isFinite(value)) {
    throw new Error(`${label} must be a finite decimal weight.`);
  }

  if (value < 0 || value > 1) {
    throw new Error(`${label} must be a decimal weight between 0 and 1.`);
  }
}

function isPassiveFlowScenarioType(
  value: unknown,
): value is PassiveFlowScenarioType {
  return PASSIVE_FLOW_SCENARIO_TYPES.includes(value as PassiveFlowScenarioType);
}

function requireScenarioWeight(value: number | null, label: string) {
  if (value === null) {
    throw new Error(`${label} is required for this scenario.`);
  }

  return value;
}

// UI percentage inputs are percentage points. For example, 1.25 means 1.25%,
// and is converted here to the decimal weight 0.0125 used by formulas.
export function normalizePercentInputToDecimal(
  value: NumericInput,
  label = "percentage input",
) {
  const parsed = parseNumericInput(value, label);
  assertNonNegative(parsed, label);

  if (parsed > 100) {
    throw new Error(`${label} must be 100 percentage points or less.`);
  }

  return parsed / 100;
}

export function calculatePassiveDemand(
  trackingAum: number,
  indexWeight: number,
) {
  assertNonNegative(trackingAum, "tracking AUM");
  assertDecimalWeight(indexWeight, "index weight");

  return trackingAum * indexWeight;
}

export function calculatePassiveFlowDollars(
  trackedAssets: number,
  targetWeight: number,
  currentWeight: number,
) {
  assertNonNegative(trackedAssets, "tracked assets");
  assertDecimalWeight(targetWeight, "target index weight");
  assertDecimalWeight(currentWeight, "current index weight");

  return trackedAssets * (targetWeight - currentWeight);
}

export function calculatePassiveFlowShares(
  passiveFlowDollars: number,
  price: number,
) {
  assertFiniteNumber(passiveFlowDollars, "passive flow dollars");
  assertPositive(price, "price");

  return passiveFlowDollars / price;
}

export function calculateDaysToTrade(
  passiveFlowDollars: number,
  averageDailyDollarVolume: number,
) {
  assertFiniteNumber(passiveFlowDollars, "passive flow dollars");
  assertPositive(averageDailyDollarVolume, "average daily dollar volume");

  return Math.abs(passiveFlowDollars) / averageDailyDollarVolume;
}

export function calculateShareVolumeDaysToTrade(
  passiveFlowShares: number,
  averageDailyVolume: number,
) {
  assertFiniteNumber(passiveFlowShares, "passive flow shares");
  assertPositive(averageDailyVolume, "average daily share volume");

  return Math.abs(passiveFlowShares) / averageDailyVolume;
}

export function calculateFloatAbsorption(
  passiveFlowShares: number,
  floatShares: number,
) {
  assertFiniteNumber(passiveFlowShares, "passive flow shares");
  assertPositive(floatShares, "float shares");

  return passiveFlowShares / floatShares;
}

export function calculateReweightingDemand(
  trackingAum: number,
  oldWeight: number,
  newWeight: number,
) {
  return calculatePassiveFlowDollars(trackingAum, newWeight, oldWeight);
}

export function calculateExitPressure(trackingAum: number, oldWeight: number) {
  return calculatePassiveFlowDollars(trackingAum, 0, oldWeight);
}

export function classifyDaysToTradeSeverity(
  daysToTrade: number,
): PassiveFlowSeverity {
  assertNonNegative(daysToTrade, "days to trade");

  if (daysToTrade < 1) {
    return "Low";
  }

  if (daysToTrade < 3) {
    return "Moderate";
  }

  if (daysToTrade < 10) {
    return "Elevated";
  }

  return "Severe";
}

export function classifyFloatAbsorptionSeverity(
  floatAbsorption: number,
): PassiveFlowSeverity {
  assertFiniteNumber(floatAbsorption, "float absorption");
  const absoluteFloatAbsorption = Math.abs(floatAbsorption);

  if (absoluteFloatAbsorption < 0.01) {
    return "Low";
  }

  if (absoluteFloatAbsorption < 0.05) {
    return "Moderate";
  }

  if (absoluteFloatAbsorption < 0.1) {
    return "Elevated";
  }

  return "Severe";
}

export function calculateScenarioTable({
  trackingAum,
  price,
  averageDailyVolume,
  averageDailyDollarVolume,
  floatShares,
  scenarioWeightsPercent = PASSIVE_FLOW_PRESET_WEIGHTS_PERCENT,
}: {
  trackingAum: number;
  price: number;
  averageDailyVolume: number;
  averageDailyDollarVolume: number;
  floatShares: number;
  scenarioWeightsPercent?: readonly number[];
}): PassiveFlowScenarioRow[] {
  return scenarioWeightsPercent.map((weightPercent) => {
    const weight = normalizePercentInputToDecimal(
      weightPercent,
      "scenario weight",
    );
    const estimatedPassiveDemand = calculatePassiveFlowDollars(
      trackingAum,
      weight,
      0,
    );
    const passiveFlowShares = calculatePassiveFlowShares(
      estimatedPassiveDemand,
      price,
    );
    const daysToTrade = calculateShareVolumeDaysToTrade(
      passiveFlowShares,
      averageDailyVolume,
    );
    const dollarVolumeDaysToTrade = calculateDaysToTrade(
      estimatedPassiveDemand,
      averageDailyDollarVolume,
    );
    const floatAbsorption = calculateFloatAbsorption(
      passiveFlowShares,
      floatShares,
    );

    return {
      weightPercent,
      weight,
      estimatedPassiveDemand,
      passiveFlowShares,
      daysToTrade,
      dollarVolumeDaysToTrade,
      floatAbsorption,
      daysToTradeSeverity: classifyDaysToTradeSeverity(daysToTrade),
      floatAbsorptionSeverity:
        classifyFloatAbsorptionSeverity(floatAbsorption),
    };
  });
}

export function validatePassiveFlowInputs(
  input: PassiveFlowInput,
): PassiveFlowValidation {
  const errors: string[] = [];
  let trackingAum = Number.NaN;
  let currentIndexWeight = 0;
  let price = Number.NaN;
  let averageDailyVolume = Number.NaN;
  let averageDailyDollarVolume = Number.NaN;
  let floatShares = Number.NaN;
  let indexWeight: number | null = null;
  let oldIndexWeight: number | null = null;
  let newIndexWeight: number | null = null;

  if (!isPassiveFlowScenarioType(input.scenarioType)) {
    errors.push(
      "scenario type must be new inclusion, reweighting, or exit/removal.",
    );
  }

  function capture<T>(callback: () => T): T | null {
    try {
      return callback();
    } catch (error) {
      errors.push(error instanceof Error ? error.message : "Invalid input.");
      return null;
    }
  }

  const parsedTrackingAum = capture(() =>
    parseNumericInput(input.trackingAum, "tracking AUM"),
  );
  if (parsedTrackingAum !== null) {
    trackingAum = parsedTrackingAum;
    if (trackingAum < 0) {
      errors.push("tracking AUM cannot be negative.");
    }
  }

  if (
    input.currentIndexWeightPercent !== null &&
    input.currentIndexWeightPercent !== undefined &&
    String(input.currentIndexWeightPercent).trim().length > 0
  ) {
    const parsedCurrentIndexWeight = capture(() =>
      normalizePercentInputToDecimal(
        input.currentIndexWeightPercent,
        "current index weight",
      ),
    );
    if (parsedCurrentIndexWeight !== null) {
      currentIndexWeight = parsedCurrentIndexWeight;
    }
  }

  const parsedPrice = capture(() => parseNumericInput(input.price, "price"));
  if (parsedPrice !== null) {
    price = parsedPrice;
    if (price <= 0) {
      errors.push("price must be greater than zero.");
    }
  }

  const parsedAverageDailyVolume = capture(() =>
    parseNumericInput(input.averageDailyVolume, "average daily share volume"),
  );
  if (parsedAverageDailyVolume !== null) {
    averageDailyVolume = parsedAverageDailyVolume;
    if (averageDailyVolume <= 0) {
      errors.push("average daily share volume must be greater than zero.");
    }
  }

  const parsedAverageDailyDollarVolume = capture(() =>
    parseNumericInput(
      input.averageDailyDollarVolume,
      "average daily dollar volume",
    ),
  );
  if (parsedAverageDailyDollarVolume !== null) {
    averageDailyDollarVolume = parsedAverageDailyDollarVolume;
    if (averageDailyDollarVolume <= 0) {
      errors.push("average daily dollar volume must be greater than zero.");
    }
  }

  const parsedFloatShares = capture(() =>
    parseNumericInput(input.floatShares, "float shares"),
  );
  if (parsedFloatShares !== null) {
    floatShares = parsedFloatShares;
    if (floatShares <= 0) {
      errors.push("float shares must be greater than zero.");
    }
  }

  if (input.scenarioType === "new_inclusion") {
    indexWeight = capture(() =>
      normalizePercentInputToDecimal(
        input.indexWeightPercent,
        "hypothetical index weight",
      ),
    );
  }

  if (input.scenarioType === "reweighting") {
    oldIndexWeight = capture(() =>
      normalizePercentInputToDecimal(
        input.oldIndexWeightPercent,
        "old index weight",
      ),
    );
    newIndexWeight = capture(() =>
      normalizePercentInputToDecimal(
        input.newIndexWeightPercent,
        "new index weight",
      ),
    );
  }

  if (input.scenarioType === "exit_removal") {
    oldIndexWeight = capture(() =>
      normalizePercentInputToDecimal(
        input.oldIndexWeightPercent,
        "old index weight",
      ),
    );
  }

  if (errors.length > 0) {
    return { ok: false, errors, normalizedInput: null };
  }

  return {
    ok: true,
    errors: [],
    normalizedInput: {
      scenarioType: input.scenarioType,
      scenarioLabel: String(input.scenarioLabel ?? "").trim(),
      trackingAum,
      currentIndexWeight,
      indexWeight,
      oldIndexWeight,
      newIndexWeight,
      price,
      averageDailyVolume,
      averageDailyDollarVolume,
      floatShares,
      notes: String(input.notes ?? "").trim(),
      selectedSnapshotId: input.selectedSnapshotId ?? null,
    },
  };
}

function formatCurrency(value: number) {
  if (!Number.isFinite(value)) {
    return "Not available";
  }

  const absoluteValue = Math.abs(value);
  const sign = value < 0 ? "-" : "";

  if (absoluteValue >= 1_000_000_000_000) {
    return `${sign}$${(absoluteValue / 1_000_000_000_000).toFixed(2)}T`;
  }

  if (absoluteValue >= 1_000_000_000) {
    return `${sign}$${(absoluteValue / 1_000_000_000).toFixed(2)}B`;
  }

  if (absoluteValue >= 1_000_000) {
    return `${sign}$${(absoluteValue / 1_000_000).toFixed(2)}M`;
  }

  if (absoluteValue >= 1_000) {
    return `${sign}$${(absoluteValue / 1_000).toFixed(2)}K`;
  }

  return `${sign}$${absoluteValue.toFixed(2)}`;
}

export function formatPassiveFlowOutput({
  estimatedPassiveDemand,
  passiveFlowShares,
  daysToTrade,
  dollarVolumeDaysToTrade,
  floatAbsorption,
}: {
  estimatedPassiveDemand: number;
  passiveFlowShares: number;
  daysToTrade: number;
  dollarVolumeDaysToTrade: number;
  floatAbsorption: number;
}): PassiveFlowFormattedOutput {
  return {
    estimatedPassiveDemand: formatCurrency(estimatedPassiveDemand),
    passiveFlowShares: Number.isFinite(passiveFlowShares)
      ? `${passiveFlowShares.toLocaleString(undefined, {
          maximumFractionDigits: 0,
        })} shares`
      : "Not available",
    daysToTrade: Number.isFinite(daysToTrade)
      ? `${daysToTrade.toFixed(2)} days`
      : "Not available",
    dollarVolumeDaysToTrade: Number.isFinite(dollarVolumeDaysToTrade)
      ? `${dollarVolumeDaysToTrade.toFixed(2)} days`
      : "Not available",
    floatAbsorption: Number.isFinite(floatAbsorption)
      ? `${(floatAbsorption * 100).toFixed(2)}%`
      : "Not available",
  };
}

export function calculatePrimaryScenario(
  input: NormalizedPassiveFlowInput,
) {
  if (input.scenarioType === "reweighting") {
    return calculateReweightingDemand(
      input.trackingAum,
      requireScenarioWeight(input.oldIndexWeight, "old index weight"),
      requireScenarioWeight(input.newIndexWeight, "new index weight"),
    );
  }

  if (input.scenarioType === "exit_removal") {
    return calculateExitPressure(
      input.trackingAum,
      requireScenarioWeight(input.oldIndexWeight, "old index weight"),
    );
  }

  return calculatePassiveFlowDollars(
    input.trackingAum,
    requireScenarioWeight(input.indexWeight, "hypothetical index weight"),
    input.currentIndexWeight,
  );
}
