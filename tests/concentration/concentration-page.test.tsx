// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ConcentrationPage from "@/app/concentration/page";
import { validateNoBannedFinanceLanguage } from "@/lib/db-validation";

vi.mock("@/components/concentration/weight-distribution-chart", () => ({
  WeightDistributionChart: () => <div>Weight Distribution Chart</div>,
}));

vi.mock("@/components/concentration/cumulative-weight-chart", () => ({
  CumulativeWeightChart: () => <div>Cumulative Concentration Chart</div>,
}));

vi.mock("@/components/concentration/sector-concentration-chart", () => ({
  SectorConcentrationChart: () => <div>Sector Concentration Chart</div>,
}));

describe("concentration dashboard page", () => {
  it("renders the flagship concentration dashboard with source and limitation context", async () => {
    render(await ConcentrationPage());

    expect(
      screen.getByRole("heading", { name: "Concentration Risk Dashboard" }),
    ).toBeInTheDocument();
    expect(screen.getAllByText("Synthetic demo data").length).toBeGreaterThan(
      0,
    );
    expect(screen.getAllByText("Synthetic Demo Dataset").length).toBeGreaterThan(
      0,
    );
    expect(
      screen.getAllByText(
        "Synthetic data for interface and formula testing only. Not real index holdings.",
      ).length,
    ).toBeGreaterThan(0);
    expect(screen.getAllByText("Dataset provenance").length).toBeGreaterThan(1);
    expect(
      screen.getAllByText(/SYNTHETIC_DEMO_CONCENTRATION/i).length,
    ).toBeGreaterThan(0);
  });

  it("renders required metrics, stress section, and formula references", async () => {
    render(await ConcentrationPage());

    expect(screen.getByText("Number of holdings")).toBeInTheDocument();
    expect(screen.getByText("Total weight")).toBeInTheDocument();
    expect(screen.getByText("Top 5 weight")).toBeInTheDocument();
    expect(screen.getByText("Top 10 weight")).toBeInTheDocument();
    expect(screen.getAllByText("HHI").length).toBeGreaterThan(0);
    expect(
      screen.getAllByText("Effective number of stocks").length,
    ).toBeGreaterThan(0);
    expect(
      screen.getByRole("heading", { name: "Drawdown stress scenarios" }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByText(/estimated_index_impact/i).length,
    ).toBeGreaterThan(0);
    expect(
      screen.getByRole("heading", { name: "Formula reference" }),
    ).toBeInTheDocument();
  });

  it("does not render banned recommendation terms as standalone words", async () => {
    render(await ConcentrationPage());

    const pageText = document.body.textContent?.toLowerCase() ?? "";
    const validation = validateNoBannedFinanceLanguage(pageText);

    expect(validation.ok).toBe(true);
    expect(pageText).not.toMatch(/price target|will enter the index/i);
  });
});
