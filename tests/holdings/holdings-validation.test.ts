import { describe, expect, it } from "vitest";
import { parseHoldingsCsv } from "@/lib/holdings-csv";
import {
  calculateTotalWeightPercent,
  detectDuplicateTickers,
  normalizeWeightPercentToDecimal,
  validateHoldingsRows,
  validateImportMetadata,
} from "@/lib/holdings-validation";

const validCsv = `ticker,companyName,weightPercent,sector,industry,rank,exchange,cik,isFinancial
demo_a,Demo Alpha Holdings,40,Technology,Software,2,NASDAQ,0000000001,false
DEMO_B,Demo Beta Holdings,35,Industrials,Machinery,1,NYSE,0000000002,false
DEMO_C,Demo Gamma Holdings,25,Health Care,Services,,NYSE,,`;

const validMetadata = {
  indexCode: "SP500",
  proxyInstrumentTicker: "DEMO_PROXY",
  proxyInstrumentName: "Demo Proxy ETF",
  sourceName: "Demo ETF Sponsor",
  sourceType: "etf_holdings_proxy",
  sourceUrl: "https://example.test/holdings.csv",
  citationLabel: "",
  snapshotDate: "2026-06-01",
  limitationNote:
    "Proxy holdings snapshot manually imported for educational market-structure analysis. Not official licensed index constituent data.",
  makeActive: true,
};

describe("holdings CSV parsing and validation", () => {
  it("parses valid CSV rows and normalizes ticker, rank, and percent weights", () => {
    const rows = parseHoldingsCsv(validCsv);
    const validation = validateHoldingsRows(rows);

    expect(validation.errors).toEqual([]);
    expect(validation.warnings).toEqual([]);
    expect(validation.rowCount).toBe(3);
    expect(validation.totalWeightPercent).toBeCloseTo(100);
    expect(validation.normalizedRows.map((row) => row.ticker)).toEqual([
      "DEMO_A",
      "DEMO_B",
      "DEMO_C",
    ]);
    expect(validation.normalizedRows.map((row) => row.rank)).toEqual([2, 1, 3]);
    expect(validation.normalizedRows[0].weight).toBeCloseTo(0.4);
    expect(validation.topRowsPreview[0].ticker).toBe("DEMO_A");
  });

  it("rejects CSV missing required columns", () => {
    expect(() =>
      parseHoldingsCsv("ticker,companyName\nDEMO_A,Demo Alpha"),
    ).toThrow(/weightPercent/i);
  });

  it("ignores blank rows without lowering the row count", () => {
    const rows = parseHoldingsCsv(`${validCsv}\n,,,\n`);
    const validation = validateHoldingsRows(rows);

    expect(validation.errors).toEqual([]);
    expect(validation.rowCount).toBe(3);
  });

  it("rejects invalid and negative weight inputs", () => {
    const invalidRows = parseHoldingsCsv(
      "ticker,companyName,weightPercent\nDEMO_A,Demo Alpha,nope\nDEMO_B,Demo Beta,-2",
    );
    const validation = validateHoldingsRows(invalidRows);

    expect(validation.errors.join(" ")).toMatch(/finite number/i);
    expect(validation.errors.join(" ")).toMatch(/negative/i);
  });

  it("rejects duplicate normalized tickers before import", () => {
    const rows = parseHoldingsCsv(
      "ticker,companyName,weightPercent\n demo_a ,Demo Alpha,50\nDEMO_A,Demo Alpha Duplicate,50",
    );
    const validation = validateHoldingsRows(rows);

    expect(detectDuplicateTickers(rows)).toEqual(["DEMO_A"]);
    expect(validation.duplicateTickers).toEqual(["DEMO_A"]);
    expect(validation.errors.join(" ")).toMatch(/duplicate ticker/i);
  });

  it("accepts totals inside 95 to 105 percent and warns outside 99 to 101", () => {
    const rows = parseHoldingsCsv(
      "ticker,companyName,weightPercent\nDEMO_A,Demo Alpha,50\nDEMO_B,Demo Beta,45",
    );
    const validation = validateHoldingsRows(rows);

    expect(validation.errors).toEqual([]);
    expect(validation.totalWeightPercent).toBeCloseTo(95);
    expect(validation.warnings.join(" ")).toMatch(/outside 99 to 101/i);
  });

  it("does not create a total-weight warning inside 99 to 101 percent", () => {
    const rows = parseHoldingsCsv(
      "ticker,companyName,weightPercent\nDEMO_A,Demo Alpha,50\nDEMO_B,Demo Beta,50",
    );
    const validation = validateHoldingsRows(rows);

    expect(validation.errors).toEqual([]);
    expect(validation.warnings.join(" ")).not.toMatch(/outside 99 to 101/i);
  });

  it("rejects totals outside 95 to 105 percent", () => {
    const rows = parseHoldingsCsv(
      "ticker,companyName,weightPercent\nDEMO_A,Demo Alpha,50\nDEMO_B,Demo Beta,44.9",
    );
    const validation = validateHoldingsRows(rows);

    expect(validation.errors.join(" ")).toMatch(/between 95 and 105/i);
  });

  it("rejects likely decimal-unit CSVs instead of guessing mixed units", () => {
    const rows = parseHoldingsCsv(
      "ticker,companyName,weightPercent\nDEMO_A,Demo Alpha,0.50\nDEMO_B,Demo Beta,0.50",
    );
    const validation = validateHoldingsRows(rows);

    expect(validation.errors.join(" ")).toMatch(/percentage-point/i);
  });

  it("warns when sector metadata is blank", () => {
    const rows = parseHoldingsCsv(
      "ticker,companyName,weightPercent,sector\nDEMO_A,Demo Alpha,50,\nDEMO_B,Demo Beta,50,Industrials",
    );
    const validation = validateHoldingsRows(rows);

    expect(validation.errors).toEqual([]);
    expect(validation.missingSectorCount).toBe(1);
    expect(validation.warnings.join(" ")).toMatch(/sector/i);
  });

  it("rejects oversized CSV text and row counts", () => {
    expect(() => parseHoldingsCsv("x".repeat(5 * 1024 * 1024 + 1))).toThrow(
      /5MB/i,
    );

    const tooManyRows = [
      "ticker,companyName,weightPercent",
      ...Array.from(
        { length: 10_001 },
        (_unused, index) => `DEMO_${index},Demo ${index},0.01`,
      ),
    ].join("\n");

    expect(() => parseHoldingsCsv(tooManyRows)).toThrow(/10,000/i);
  });

  it("converts percentage-point weights to decimal database weights", () => {
    expect(normalizeWeightPercentToDecimal("5.25")).toBeCloseTo(0.0525);
    expect(calculateTotalWeightPercent(parseHoldingsCsv(validCsv))).toBeCloseTo(
      100,
    );
  });
});

describe("holdings import metadata validation", () => {
  it("accepts complete proxy snapshot metadata", () => {
    expect(validateImportMetadata(validMetadata).errors).toEqual([]);
  });

  it("rejects missing source, snapshot date, limitation note, and source reference", () => {
    const validation = validateImportMetadata({
      ...validMetadata,
      sourceName: "",
      sourceUrl: "",
      citationLabel: "",
      snapshotDate: "",
      limitationNote: "",
    });

    expect(validation.errors.join(" ")).toMatch(/source/i);
    expect(validation.errors.join(" ")).toMatch(/snapshotDate/i);
    expect(validation.errors.join(" ")).toMatch(/limitationNote/i);
    expect(validation.errors.join(" ")).toMatch(/source URL or citation label/i);
  });

  it("rejects invalid index codes before database import", () => {
    const validation = validateImportMetadata({
      ...validMetadata,
      indexCode: "NOT_AN_INDEX",
    });

    expect(validation.errors.join(" ")).toMatch(/indexCode/i);
  });

  it("rejects non-holdings source types for snapshot imports", () => {
    const validation = validateImportMetadata({
      ...validMetadata,
      sourceType: "official_methodology",
    });

    expect(validation.errors.join(" ")).toMatch(/Invalid option/i);
  });

  it("rejects invalid snapshotDate calendar values", () => {
    const validation = validateImportMetadata({
      ...validMetadata,
      snapshotDate: "2026-02-31",
    });

    expect(validation.errors.join(" ")).toMatch(/real YYYY-MM-DD calendar date/i);
  });

  it("rejects future snapshotDate values", () => {
    const validation = validateImportMetadata({
      ...validMetadata,
      snapshotDate: "2999-01-01",
    });

    expect(validation.errors.join(" ")).toMatch(/snapshotDate cannot be in the future/i);
  });
});
