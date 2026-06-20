// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import MethodologyPage from "@/app/methodology/page";
import {
  formulaReferences,
  getMethodologyPageData,
  type MethodologyPrismaClient,
} from "@/lib/methodology";

describe("methodology page", () => {
  it("renders the upgraded methodology heading and core research framing", async () => {
    render(await MethodologyPage());

    expect(
      screen.getByRole("heading", {
        name: /Methodology and source transparency/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(/educational market-structure research/i)).toBeInTheDocument();
    expect(screen.getByText(/not stock research/i)).toBeInTheDocument();
    expect(screen.getAllByText(/not investment advice/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/not price prediction/i).length).toBeGreaterThan(0);
  });

  it("renders source hierarchy, formula reference, compliance table, and freshness policy", async () => {
    render(await MethodologyPage());

    expect(screen.getByRole("heading", { name: /Data Source Hierarchy/i })).toBeInTheDocument();
    expect(screen.getByText(/Official index methodology documents/i)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Formula Reference/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /top 5 weight/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /passive flow shock/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Banned vs Acceptable Language/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Source Freshness Policy/i })).toBeInTheDocument();
  });

  it("renders the source registry from seeded Phase 2 data", async () => {
    render(await MethodologyPage());

    const sourceRegistry = screen.getByTestId("source-registry");

    expect(
      within(sourceRegistry).getAllByText("S&P U.S. Indices Methodology").length,
    ).toBeGreaterThan(0);
    expect(within(sourceRegistry).getAllByText("SEC EDGAR API").length).toBeGreaterThan(0);
    expect(
      within(sourceRegistry).getAllByText("ETF Holdings Proxy Snapshots").length,
    ).toBeGreaterThan(0);
    expect(within(sourceRegistry).getAllByText("MANUAL_CSV_IMPORTS").length).toBeGreaterThan(0);
  });

  it("renders the index rule source map from seeded Phase 2 data", async () => {
    render(await MethodologyPage());

    const ruleMap = screen.getByTestId("methodology-rule-source-map");

    expect(within(ruleMap).getByText("S&P 500")).toBeInTheDocument();
    expect(within(ruleMap).getByText("Nasdaq-100")).toBeInTheDocument();
    expect(within(ruleMap).getByText("Dow Jones Industrial Average")).toBeInTheDocument();
    expect(within(ruleMap).getByText("Russell 2000")).toBeInTheDocument();
    expect(within(ruleMap).getAllByText(/High-level public methodology/i).length).toBeGreaterThan(0);
  });

  it("renders a static fallback warning when source registry data is empty", async () => {
    const { DataSourceTable } = await import("@/components/research/data-source-table");

    render(<DataSourceTable sources={[]} />);

    expect(screen.getByText(/Phase 2 seed data may not have been run/i)).toBeInTheDocument();
  });

  it("renders an incomplete source-map warning when methodology rules are missing", async () => {
    const { MethodologyRuleMatrix } = await import(
      "@/components/research/methodology-rule-matrix"
    );

    render(<MethodologyRuleMatrix ruleSourceMap={[]} />);

    expect(screen.getByText(/source-map data is incomplete/i)).toBeInTheDocument();
  });

  it("renders an incomplete source-map warning when a seeded index has no rules", async () => {
    const { MethodologyRuleMatrix } = await import(
      "@/components/research/methodology-rule-matrix"
    );

    render(
      <MethodologyRuleMatrix
        ruleSourceMap={[
          {
            id: "test-index-id",
            code: "SP500",
            name: "S&P 500",
            family: "S&P Dow Jones Indices",
            weightingMethod: "float-adjusted market capitalization",
            selectionMechanism: "methodology rules with committee discretion",
            mainRisk: "concentration risk",
            rules: [],
          },
        ]}
      />,
    );

    expect(screen.getByText(/source map incomplete/i)).toBeInTheDocument();
    expect(screen.getByText(/Missing seeded rule category/i)).toBeInTheDocument();
    expect(screen.getByText(/Missing source label/i)).toBeInTheDocument();
  });
});

describe("methodology page helpers", () => {
  it("returns seeded data sources and four index rule groups", async () => {
    const result = await getMethodologyPageData();

    expect(result.error).toBeNull();
    expect(result.dataSources.length).toBeGreaterThanOrEqual(7);
    expect(result.ruleSourceMap).toHaveLength(4);
    for (const indexGroup of result.ruleSourceMap) {
      expect(indexGroup.rules.length).toBeGreaterThanOrEqual(1);
      expect(indexGroup.rules[0]?.source.citationLabel).toBeTruthy();
    }
  });

  it("returns a graceful error shape when database access fails", async () => {
    const failingClient = {
      dataSource: {
        findMany: vi.fn().mockRejectedValue(new Error("database unavailable")),
      },
      index: {
        findMany: vi.fn(),
      },
    } as unknown as MethodologyPrismaClient;

    const result = await getMethodologyPageData(failingClient);

    expect(result.dataSources).toEqual([]);
    expect(result.indexes).toEqual([]);
    expect(result.ruleSourceMap).toEqual([]);
    expect(result.error).toMatch(/methodology database/i);
  });
});

describe("methodology formula reference", () => {
  it("includes every required formula with documented Phase 0 units and caveats", () => {
    const formulaNames = formulaReferences.map((formula) => formula.name);

    expect(formulaNames).toEqual([
      "top 5 weight",
      "top 10 weight",
      "HHI",
      "effective number of stocks",
      "return contribution",
      "passive flow shock",
      "days to trade",
      "float absorption",
      "drawdown stress",
    ]);

    expect(
      formulaReferences.find((formula) => formula.name === "passive flow shock")
        ?.formula,
    ).toContain("passive_flow_shares");
    expect(
      formulaReferences.find((formula) => formula.name === "days to trade")
        ?.formula,
    ).toContain("average_daily_volume");
    expect(
      formulaReferences.find((formula) => formula.name === "return contribution")
        ?.formula,
    ).toContain("total_return");
  });
});
