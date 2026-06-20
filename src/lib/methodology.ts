import { getPrismaClient } from "@/lib/db";
import type { PrismaClient } from "@/generated/prisma/client";

const CORE_INDEX_CODES = ["SP500", "NDX100", "DJIA", "RUT2000"] as const;

export type MethodologyPrismaClient = Pick<PrismaClient, "dataSource" | "index">;

export type MethodologyDataSource = {
  id: string;
  name: string;
  sourceType: string;
  publisher: string;
  url: string | null;
  citationLabel: string;
  accessType: string;
  licenseNote: string;
  reliabilityTier: string;
  limitationNote: string;
};

export type MethodologyIndexSummary = {
  id: string;
  code: string;
  name: string;
  family: string;
  weightingMethod: string;
  selectionMechanism: string;
  mainRisk: string;
};

export type MethodologyRuleSourceMapItem = MethodologyIndexSummary & {
  rules: Array<{
    id: string;
    category: string;
    ruleName: string;
    ruleSummary: string;
    ruleType: string;
    confidenceLevel: string;
    limitationNote: string;
    source: {
      name: string;
      citationLabel: string;
    };
  }>;
};

export type MethodologyPageData = {
  dataSources: MethodologyDataSource[];
  indexes: MethodologyIndexSummary[];
  ruleSourceMap: MethodologyRuleSourceMapItem[];
  error: string | null;
};

export const sourceHierarchyItems = [
  {
    rank: 1,
    title: "Official index methodology documents",
    usedFor: "Rule categories, construction logic, weighting concepts, review process, and discretion caveats.",
    notUsedFor: "Current official constituents, exact weights, or live membership.",
    reliabilityLevel: "Highest for rules and definitions",
    limitation:
      "Methodology documents describe process and may not include licensed datasets or current provider decisions.",
  },
  {
    rank: 2,
    title: "Official regulatory and company filings",
    usedFor: "Issuer facts, filing context, CIK linkage, and company disclosure references.",
    notUsedFor: "Proof of index membership or official index weight.",
    reliabilityLevel: "High for filed issuer disclosures",
    limitation:
      "Filings can be amended, stale, or based on definitions that differ from index provider datasets.",
  },
  {
    rank: 3,
    title: "Public ETF holdings proxy snapshots",
    usedFor: "Dated proxy exposure snapshots for educational concentration and scenario context.",
    notUsedFor: "Official licensed index constituent or weight data.",
    reliabilityLevel: "Proxy only",
    limitation:
      "Holdings may differ because of sampling, cash, derivatives, corporate actions, timing, and disclosure lag.",
  },
  {
    rank: 4,
    title: "Market price and volume data",
    usedFor: "Historical liquidity scale, return contribution context, and later scenario inputs.",
    notUsedFor: "Price predictions or recommendation-style guidance.",
    reliabilityLevel: "Source-dependent historical input",
    limitation:
      "Coverage, adjustment method, delay, and licensing must be visible before use in flagship models.",
  },
  {
    rank: 5,
    title: "User-entered scenario assumptions",
    usedFor: "Explicit sensitivity inputs for educational what-if models.",
    notUsedFor: "Claiming actual provider decisions, actual fund activity, or exact passive demand.",
    reliabilityLevel: "Assumption only",
    limitation:
      "User-entered values are scenario inputs and must remain separated from sourced historical data.",
  },
];

export const formulaReferences = [
  {
    name: "top 5 weight",
    formula: "top_5_weight = sum(5 largest weight_i values)",
    inputUnits: ["weight_i as decimal weight, where 5% is 0.05"],
    outputUnits: "Percent of index or proxy basket",
    meaning: "Shows how much of a basket is concentrated in its five largest rows.",
    limitation:
      "Requires trustworthy weights and must sort by weight before selecting rows.",
    status: "Implemented in the V1 concentration dashboard and covered by formula tests.",
  },
  {
    name: "top 10 weight",
    formula: "top_10_weight = sum(10 largest weight_i values)",
    inputUnits: ["weight_i as decimal weight, where 5% is 0.05"],
    outputUnits: "Percent of index or proxy basket",
    meaning: "Shows how much of a basket is concentrated in its ten largest rows.",
    limitation:
      "Requires trustworthy weights and must not assume source rows are pre-sorted.",
    status: "Implemented in the V1 concentration dashboard and covered by formula tests.",
  },
  {
    name: "HHI",
    formula: "HHI_decimal = sum(weight_i ^ 2); HHI_10000 = HHI_decimal * 10000",
    inputUnits: ["weight_i as decimal weight"],
    outputUnits: "Unitless decimal score and optional 0-10,000 score",
    meaning: "Measures concentration across all included securities.",
    limitation:
      "Interpretable only when source basket coverage and weight treatment are clearly documented.",
    status: "Implemented in the V1 concentration dashboard and covered by formula tests.",
  },
  {
    name: "effective number of stocks",
    formula: "effective_number_of_stocks = 1 / HHI_decimal",
    inputUnits: ["HHI_decimal as a unitless concentration score"],
    outputUnits: "Count",
    meaning:
      "Converts HHI into the number of equally weighted stocks that would create the same concentration.",
    limitation: "Must error when HHI is zero or missing.",
    status: "Implemented in the V1 concentration dashboard and covered by formula tests.",
  },
  {
    name: "return contribution",
    formula:
      "return_contribution_i = beginning_weight_i * return_i; total_return = sum(return_contribution_i)",
    inputUnits: ["beginning_weight_i as decimal weight", "return_i as decimal return"],
    outputUnits: "Percentage points",
    meaning: "Explains how much each security contributed to a historical basket return.",
    limitation: "Describes a past or hypothetical period and is not a forecast.",
    status: "Implemented for available return inputs and displayed only when source context supports it.",
  },
  {
    name: "passive flow shock",
    formula:
      "passive_flow_dollars = tracked_assets * (target_weight - current_weight); passive_flow_shares = passive_flow_dollars / price",
    inputUnits: [
      "tracked_assets as currency",
      "target_weight and current_weight as decimal weights",
      "price as currency per share",
    ],
    outputUnits: "Currency and share count",
    meaning:
      "Estimates a hypothetical flow-pressure scale under stated assumptions.",
    limitation:
      "Does not predict actual fund activity, provider decisions, or future security prices.",
    status: "Implemented in the V1 passive-flow model with manual scenario assumptions.",
  },
  {
    name: "days to trade",
    formula:
      "days_to_trade = abs(passive_flow_shares) / average_daily_volume; or abs(passive_flow_dollars) / average_daily_dollar_volume",
    inputUnits: [
      "passive_flow_shares as share count",
      "average_daily_volume as shares per day",
      "passive_flow_dollars as currency",
      "average_daily_dollar_volume as currency per day",
    ],
    outputUnits: "Trading days",
    meaning: "Scales a modeled flow scenario against historical liquidity.",
    limitation: "Not a statement that activity occurs across that exact number of days.",
    status: "Implemented in the V1 passive-flow model with share-volume and dollar-volume views.",
  },
  {
    name: "float absorption",
    formula: "float_absorption = passive_flow_shares / float_shares",
    inputUnits: ["passive_flow_shares as share count", "float_shares as share count"],
    outputUnits: "Percent of float",
    meaning: "Shows how large a scenario is relative to public float.",
    limitation: "Float definitions can differ by source and become stale.",
    status: "Implemented in the V1 passive-flow model using modeled shares and float-share assumptions.",
  },
  {
    name: "drawdown stress",
    formula: "drawdown_stress = sum(weight_i * stress_return_i)",
    inputUnits: ["weight_i as decimal weight", "stress_return_i as decimal return"],
    outputUnits: "Percent or percentage points",
    meaning: "Models how a hypothetical stress move would affect a basket.",
    limitation: "A stress scenario is not a price prediction.",
    status: "Implemented in the V1 concentration dashboard as hypothetical stress analysis.",
  },
];

export const modelLimitations = [
  {
    title: "Proxy holdings",
    body: "ETF holdings can help illustrate exposure, but they are proxy snapshots and not official licensed index constituent or weight data.",
  },
  {
    title: "Stale data",
    body: "Every table needs snapshot and import dates because methodology, filings, holdings, and market data can age at different speeds.",
  },
  {
    title: "Market-cap and float data",
    body: "Market capitalization and float fields may use different source definitions and may not align with provider datasets.",
  },
  {
    title: "Scenario assumptions",
    body: "Scenario inputs are educational assumptions and must remain visibly separate from sourced historical data.",
  },
  {
    title: "Index committee discretion",
    body: "Methodology screens cannot infer actual committee judgment, timing, provider interpretation, or licensed-data inputs.",
  },
  {
    title: "Passive AUM uncertainty",
    body: "Tracking assets can be incomplete, delayed, or defined differently across funds and products.",
  },
  {
    title: "Company eligibility uncertainty",
    body: "Eligibility concepts can depend on provider interpretation, corporate actions, filings, liquidity, and timing.",
  },
  {
    title: "User-entered data risk",
    body: "User-entered data can be incomplete or mislabeled and must be blocked from flagship use until provenance is complete.",
  },
];

export const complianceLanguageRows = [
  { banned: "buy", acceptable: "scenario estimate" },
  { banned: "sell", acceptable: "appears to pass selected published gates" },
  { banned: "hold", acceptable: "proxy snapshot" },
  { banned: "price target", acceptable: "educational model" },
  { banned: "will go up", acceptable: "not investment advice" },
  { banned: "will enter the index", acceptable: "subject to methodology and discretion" },
  { banned: "exact passive demand", acceptable: "estimated passive demand under assumptions" },
  { banned: "guaranteed inclusion", acceptable: "methodology-based scenario" },
];

export const sourceFreshnessRows = [
  {
    source: "Methodology documents",
    policy: "Manual review when provider methodology changes.",
    limitation: "Document date and import date must be shown where available.",
  },
  {
    source: "ETF holdings snapshots",
    policy: "Weekly or manual snapshot process in a later phase.",
    limitation: "Always label as proxy data with snapshot and import dates.",
  },
  {
    source: "Market data",
    policy: "Daily or manually refreshed in a later phase.",
    limitation: "Adjustment method, coverage, and source delay must be disclosed.",
  },
  {
    source: "SEC data",
    policy: "Weekly or monthly review in a later phase.",
    limitation: "Filings may be amended or stale and do not prove index membership.",
  },
  {
    source: "Research posts",
    policy: "Manual editorial approval before publication.",
    limitation: "Research notes must cite sources and keep model uncertainty visible.",
  },
];

export async function getMethodologySources(
  client: MethodologyPrismaClient = getPrismaClient(),
): Promise<MethodologyDataSource[]> {
  return client.dataSource.findMany({
    orderBy: [{ sourceType: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      sourceType: true,
      publisher: true,
      url: true,
      citationLabel: true,
      accessType: true,
      licenseNote: true,
      reliabilityTier: true,
      limitationNote: true,
    },
  });
}

export async function getIndexRuleSourceMap(
  client: MethodologyPrismaClient = getPrismaClient(),
): Promise<MethodologyRuleSourceMapItem[]> {
  const indexes = await client.index.findMany({
    where: {
      code: { in: [...CORE_INDEX_CODES] },
    },
    select: {
      id: true,
      code: true,
      name: true,
      family: true,
      weightingMethod: true,
      selectionMechanism: true,
      mainRisk: true,
      methodologyRules: {
        orderBy: [{ category: "asc" }, { ruleName: "asc" }],
        select: {
          id: true,
          category: true,
          ruleName: true,
          ruleSummary: true,
          ruleType: true,
          confidenceLevel: true,
          limitationNote: true,
          source: {
            select: {
              name: true,
              citationLabel: true,
            },
          },
        },
      },
    },
  });

  const indexOrder = new Map(CORE_INDEX_CODES.map((code, order) => [code, order]));

  return indexes
    .sort((a, b) => {
      return (
        (indexOrder.get(a.code as (typeof CORE_INDEX_CODES)[number]) ?? 99) -
        (indexOrder.get(b.code as (typeof CORE_INDEX_CODES)[number]) ?? 99)
      );
    })
    .map(({ methodologyRules, ...index }) => ({
      ...index,
      rules: methodologyRules,
    }));
}

export async function getMethodologyPageData(
  client: MethodologyPrismaClient = getPrismaClient(),
): Promise<MethodologyPageData> {
  try {
    const [dataSources, ruleSourceMap] = await Promise.all([
      getMethodologySources(client),
      getIndexRuleSourceMap(client),
    ]);

    return {
      dataSources,
      indexes: ruleSourceMap.map((index) => ({
        id: index.id,
        code: index.code,
        name: index.name,
        family: index.family,
        weightingMethod: index.weightingMethod,
        selectionMechanism: index.selectionMechanism,
        mainRisk: index.mainRisk,
      })),
      ruleSourceMap,
      error: null,
    };
  } catch {
    return {
      dataSources: [],
      indexes: [],
      ruleSourceMap: [],
      error:
        "Methodology database access is unavailable. Static methodology sections are still shown; run Phase 2 seed data if registry rows are missing.",
    };
  }
}
