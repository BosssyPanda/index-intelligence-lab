import "dotenv/config";

import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./dev.db",
});

const prisma = new PrismaClient({
  adapter,
});

const sourceRecords = [
  {
    name: "S&P U.S. Indices Methodology",
    sourceType: "official_methodology",
    publisher: "S&P Dow Jones Indices",
    url: "https://www.spglobal.com/spdji/en/documents/methodologies/methodology-sp-us-indices.pdf",
    citationLabel: "SP_US_INDICES_METHODOLOGY",
    accessType: "public_methodology_document",
    licenseNote:
      "Public methodology reference only. This does not provide licensed current constituent or weight data.",
    reliabilityTier: "official_methodology",
    limitationNote:
      "Use for high-level rule summaries and methodology context, not for live membership or official weights.",
  },
  {
    name: "Nasdaq-100 Methodology",
    sourceType: "official_methodology",
    publisher: "Nasdaq",
    url: "https://indexes.nasdaqomx.com/docs/Methodology_NDX.pdf",
    citationLabel: "NASDAQ_100_METHODOLOGY",
    accessType: "public_methodology_document",
    licenseNote:
      "Public methodology reference only. This does not provide licensed current constituent or weight data.",
    reliabilityTier: "official_methodology",
    limitationNote:
      "Use for broad methodology categories and review mechanics, not for current official membership claims.",
  },
  {
    name: "Dow Jones Averages Methodology",
    sourceType: "official_methodology",
    publisher: "S&P Dow Jones Indices",
    url: "https://www.spglobal.com/spdji/en/documents/methodologies/methodology-dj-averages.pdf",
    citationLabel: "DOW_JONES_AVERAGES_METHODOLOGY",
    accessType: "public_methodology_document",
    licenseNote:
      "Public methodology reference only. This does not provide licensed current constituent or weight data.",
    reliabilityTier: "official_methodology",
    limitationNote:
      "Use for educational discussion of average construction and committee discretion, not for live index composition.",
  },
  {
    name: "FTSE Russell U.S. Indexes Methodology",
    sourceType: "official_methodology",
    publisher: "FTSE Russell",
    url: "https://www.lseg.com/en/ftse-russell/index-resources/index-methodology",
    citationLabel: "FTSE_RUSSELL_US_INDEXES_METHODOLOGY",
    accessType: "public_methodology_document",
    licenseNote:
      "Public methodology reference only. This does not provide licensed current constituent or weight data.",
    reliabilityTier: "official_methodology",
    limitationNote:
      "Use for methodology-level Russell index concepts, not for exact reconstitution outcomes or live membership.",
  },
  {
    name: "SEC EDGAR API",
    sourceType: "issuer_filing_data",
    publisher: "U.S. Securities and Exchange Commission",
    url: "https://www.sec.gov/search-filings/edgar-application-programming-interfaces",
    citationLabel: "SEC_EDGAR_API",
    accessType: "public_api",
    licenseNote:
      "Public filing access subject to SEC terms, rate limits, and fair-access policies.",
    reliabilityTier: "official_filing_system",
    limitationNote:
      "EDGAR filings provide issuer disclosure context and do not prove current index membership or weights.",
  },
  {
    name: "ETF Holdings Proxy Snapshots",
    sourceType: "etf_holdings_proxy",
    publisher: "Public ETF sponsors",
    url: null,
    citationLabel: "ETF_HOLDINGS_PROXY_SNAPSHOTS",
    accessType: "public_proxy_snapshot",
    licenseNote:
      "Only use public ETF holdings as dated proxy snapshots when sponsor terms permit educational use.",
    reliabilityTier: "proxy_only",
    limitationNote:
      "ETF holdings proxy snapshot. This is not official licensed index constituent or weight data.",
  },
  {
    name: "Owner-Prepared Manual CSV Imports",
    sourceType: "manual_csv_import",
    publisher: "Project owner",
    url: null,
    citationLabel: "MANUAL_CSV_IMPORTS",
    accessType: "owner_supplied_file",
    licenseNote:
      "Generic source category for future owner-prepared CSV files. Each imported file must carry its own source and license review.",
    reliabilityTier: "owner_review_required",
    limitationNote:
      "Placeholder source category only. Do not treat a CSV as complete until source, citation label or URL, snapshot date, import date, and limitation note are assigned.",
  },
];

const indexRecords = [
  {
    code: "SP500",
    name: "S&P 500",
    family: "S&P Dow Jones Indices",
    description:
      "Large-cap U.S. equity index studied here through public methodology references and later proxy snapshots.",
    weightingMethod: "float-adjusted market capitalization",
    selectionMechanism: "methodology rules with committee discretion",
    mainRisk: "mega-cap concentration and liquidity pressure in passive-flow scenarios",
    sourceLabel: "SP_US_INDICES_METHODOLOGY",
    rules: [
      {
        category: "selection",
        ruleName: "Eligibility and committee review",
        ruleSummary:
          "The index uses published eligibility concepts and provider review. This project stores only high-level methodology summaries unless licensed data is provided.",
        ruleType: "methodology_summary",
        confidenceLevel: "high_level_public_methodology",
      },
      {
        category: "weighting",
        ruleName: "Float-adjusted market-cap weighting",
        ruleSummary:
          "Weights are generally tied to float-adjusted market capitalization, subject to provider methodology and source limitations.",
        ruleType: "methodology_summary",
        confidenceLevel: "high_level_public_methodology",
      },
    ],
  },
  {
    code: "NDX100",
    name: "Nasdaq-100",
    family: "Nasdaq",
    description:
      "Non-financial Nasdaq-listed large-cap index studied for methodology differences and concentration effects.",
    weightingMethod: "modified market capitalization",
    selectionMechanism: "published methodology rules and periodic review",
    mainRisk: "technology-sector concentration and modified-weighting effects",
    sourceLabel: "NASDAQ_100_METHODOLOGY",
    rules: [
      {
        category: "selection",
        ruleName: "Non-financial issuer focus",
        ruleSummary:
          "The methodology emphasizes eligible non-financial issuers listed on Nasdaq, with details dependent on the current provider methodology.",
        ruleType: "methodology_summary",
        confidenceLevel: "high_level_public_methodology",
      },
      {
        category: "weighting",
        ruleName: "Modified capitalization weighting",
        ruleSummary:
          "The index uses a modified capitalization approach that can affect concentration compared with a pure market-cap weighting method.",
        ruleType: "methodology_summary",
        confidenceLevel: "high_level_public_methodology",
      },
    ],
  },
  {
    code: "DJIA",
    name: "Dow Jones Industrial Average",
    family: "S&P Dow Jones Indices",
    description:
      "Price-weighted U.S. blue-chip average studied for structural differences from capitalization-weighted indexes.",
    weightingMethod: "price weighted",
    selectionMechanism: "committee-guided methodology",
    mainRisk: "price-weighting structure can make index exposure differ from market-cap exposure",
    sourceLabel: "DOW_JONES_AVERAGES_METHODOLOGY",
    rules: [
      {
        category: "selection",
        ruleName: "Committee-guided composition",
        ruleSummary:
          "The average uses provider methodology and committee judgment. This project does not infer future committee decisions.",
        ruleType: "methodology_summary",
        confidenceLevel: "high_level_public_methodology",
      },
      {
        category: "weighting",
        ruleName: "Price-weighted construction",
        ruleSummary:
          "Index influence is tied to share price mechanics rather than market capitalization, which creates a distinct market-structure profile.",
        ruleType: "methodology_summary",
        confidenceLevel: "high_level_public_methodology",
      },
    ],
  },
  {
    code: "RUT2000",
    name: "Russell 2000",
    family: "FTSE Russell",
    description:
      "Small-cap U.S. equity index studied for reconstitution mechanics, liquidity scale, and passive-flow scenarios.",
    weightingMethod: "float-adjusted market capitalization",
    selectionMechanism: "rules-based Russell U.S. index methodology",
    mainRisk: "smaller-company liquidity and reconstitution-linked flow pressure",
    sourceLabel: "FTSE_RUSSELL_US_INDEXES_METHODOLOGY",
    rules: [
      {
        category: "selection",
        ruleName: "Rules-based U.S. equity universe segmentation",
        ruleSummary:
          "Russell indexes use published methodology concepts for U.S. equity universe segmentation and periodic reconstitution.",
        ruleType: "methodology_summary",
        confidenceLevel: "high_level_public_methodology",
      },
      {
        category: "rebalance",
        ruleName: "Annual reconstitution framework",
        ruleSummary:
          "The methodology includes reconstitution mechanics that can be studied as market-structure events without claiming exact future membership.",
        ruleType: "methodology_summary",
        confidenceLevel: "high_level_public_methodology",
      },
    ],
  },
];

async function seedDataSources() {
  const sources = new Map<string, { id: string }>();

  for (const source of sourceRecords) {
    const saved = await prisma.dataSource.upsert({
      where: { citationLabel: source.citationLabel },
      update: source,
      create: source,
      select: { id: true, citationLabel: true },
    });
    sources.set(saved.citationLabel, saved);
  }

  return sources;
}

async function seedIndexesAndRules(sources: Map<string, { id: string }>) {
  for (const indexRecord of indexRecords) {
    const { sourceLabel, rules, ...indexData } = indexRecord;
    const source = sources.get(sourceLabel);

    if (!source) {
      throw new Error(`Missing methodology source for ${indexRecord.code}`);
    }

    const index = await prisma.index.upsert({
      where: { code: indexData.code },
      update: indexData,
      create: indexData,
      select: { id: true },
    });

    for (const rule of rules) {
      await prisma.indexMethodologyRule.upsert({
        where: {
          methodology_rule_identity: {
            indexId: index.id,
            sourceId: source.id,
            category: rule.category,
            ruleName: rule.ruleName,
          },
        },
        update: {
          ...rule,
          limitationNote:
            "High-level public methodology summary only. Not official live constituent or weight data.",
        },
        create: {
          ...rule,
          indexId: index.id,
          sourceId: source.id,
          limitationNote:
            "High-level public methodology summary only. Not official live constituent or weight data.",
        },
      });
    }
  }
}

export async function main() {
  const sources = await seedDataSources();
  await seedIndexesAndRules(sources);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
