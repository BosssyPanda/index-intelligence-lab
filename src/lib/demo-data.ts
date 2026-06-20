export const navItems = [
  { href: "/", label: "Home" },
  { href: "/rules", label: "Rules" },
  { href: "/concentration", label: "Concentration" },
  { href: "/flows", label: "Flows" },
  { href: "/simulator", label: "Simulator" },
  { href: "/research", label: "Research" },
  { href: "/methodology", label: "Methodology" },
  { href: "/about", label: "About" },
  { href: "/admin", label: "Admin" },
];

export const featureCards = [
  {
    title: "Index Rule Comparator",
    description:
      "Compare high-level methodology categories across major U.S. equity indexes without claiming exact current membership.",
    status: "High-level V1 view",
    href: "/rules",
  },
  {
    title: "Concentration Risk Dashboard",
    description:
      "Flagship V1 area for top-weight concentration, HHI, and effective stock-count explanations.",
    status: "Priority V1",
    href: "/concentration",
  },
  {
    title: "Passive Flow Shock Model",
    description:
      "Flagship V1 area for scenario-based flow pressure, liquidity scale, and limitation notes.",
    status: "Priority V1",
    href: "/flows",
  },
  {
    title: "Index Inclusion Simulator",
    description:
      "Later scenario model for methodology screens. It will not predict actual provider decisions.",
    status: "Later phase",
    href: "/simulator",
  },
  {
    title: "Research Archive",
    description:
      "Draft research notes that explain methodology, concentration, and flow mechanics for admissions review.",
    status: "Draft shell",
    href: "/research",
  },
];

export const ruleCards = [
  {
    name: "S&P 500",
    family: "S&P Dow Jones Indices",
    categories: [
      "Eligibility screens",
      "Committee discretion",
      "Float-adjusted weighting",
      "Rebalance events",
    ],
    limitation:
      "High-level methodology summary only. This shell does not contain official constituents or official weights.",
  },
  {
    name: "Nasdaq-100",
    family: "Nasdaq",
    categories: [
      "Exchange listing focus",
      "Non-financial emphasis",
      "Modified market-cap weighting",
      "Scheduled review",
    ],
    limitation:
      "High-level methodology summary only. Current membership requires an explicitly sourced and licensed dataset.",
  },
  {
    name: "Dow Jones Industrial Average",
    family: "S&P Dow Jones Indices",
    categories: [
      "Committee selection",
      "Price-weighted structure",
      "Blue-chip representation",
      "Corporate action adjustments",
    ],
    limitation:
      "High-level methodology summary only. Price weighting is described conceptually, not as live index data.",
  },
  {
    name: "Russell 2000",
    family: "FTSE Russell",
    categories: [
      "Size ranking",
      "Annual reconstitution",
      "Market-cap weighting",
      "Liquidity and investability screens",
    ],
    limitation:
      "High-level methodology summary only. Reconstitution scenarios will require careful source and date labeling.",
  },
];

export const concentrationMetrics = [
  {
    label: "Top 5 Weight",
    value: "Demo 41.6%",
    description: "Mock share of a proxy basket held by the five largest rows.",
    note: "Demo data only. Not official index data. Real snapshots will be imported later.",
  },
  {
    label: "Top 10 Weight",
    value: "Demo 56.4%",
    description: "Mock share of a proxy basket held by the ten largest rows.",
    note: "Demo data only. Not official index data. Real snapshots will be imported later.",
  },
  {
    label: "HHI",
    value: "Demo 0.078",
    description: "Mock concentration score using squared weights.",
    note: "Formula implementation and unit tests come in a later phase.",
  },
  {
    label: "Effective Number of Stocks",
    value: "Demo 12.8",
    description: "Mock equal-weight equivalent count for concentration context.",
    note: "Displayed as a mock shell metric, not a production model output.",
  },
];

export const homepageChartData = [
  { name: "Snapshot A", value: 29 },
  { name: "Snapshot B", value: 34 },
  { name: "Snapshot C", value: 41 },
  { name: "Snapshot D", value: 38 },
];

export const concentrationChartData = [
  { name: "Group 1", topWeight: 16, residual: 84 },
  { name: "Group 2", topWeight: 24, residual: 76 },
  { name: "Group 3", topWeight: 31, residual: 69 },
  { name: "Group 4", topWeight: 42, residual: 58 },
];

export const researchDrafts = [
  "Is the S&P 500 Still Diversified?",
  "Why Price Weighting Makes the Dow Structurally Weird",
  "Nasdaq-100 vs S&P 500: Same Mega-Caps, Different Rules",
  "Russell Reconstitution and Predictable Passive Trading Pressure",
  "Mega-Cap IPOs and the Passive Flow Problem",
];

export const methodologyPrinciples = [
  {
    title: "Data hierarchy",
    body: "Use methodology documents for rules, SEC filings for issuer context, ETF holdings only as proxy snapshots, and market data only as historical inputs.",
  },
  {
    title: "Official methodology vs proxy holdings",
    body: "Methodology documents explain rules. ETF holdings can illustrate exposure, but they are not official licensed index constituent or weight data.",
  },
  {
    title: "Source/date/limitation principle",
    body: "Every data table must include source, source URL or citation label, snapshot date, import date, and limitation note.",
  },
  {
    title: "Model limitation principle",
    body: "Model outputs must be labeled as scenario estimates or historical calculations, never as price predictions.",
  },
];
